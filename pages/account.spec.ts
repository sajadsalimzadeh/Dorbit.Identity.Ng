import { Injector } from '@angular/core';
import '@framework/utils/array';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TranslateService } from '@ngx-translate/core';
import { of } from 'rxjs';
import { BASE_API_URL_IDENTITY } from '../configs';
import { UserBaseRepository } from '../repositories/user-base.repository';
import { TokenRepository } from '../repositories/token.repository';
import { IndexComponent as PasswordComponent } from './password/index.component';
import { IndexComponent as ProfileComponent } from './profile/index.component';

describe('Own account API contracts', () => {
    let http: HttpTestingController;
    let users: UserBaseRepository;

    beforeEach(() => {
        TestBed.configureTestingModule({ providers: [
            provideHttpClient(), provideHttpClientTesting(),
            { provide: BASE_API_URL_IDENTITY, useValue: '/api/Identity/' },
        ] });
        http = TestBed.inject(HttpTestingController);
        users = TestBed.inject(UserBaseRepository);
    });
    afterEach(() => http.verify());

    it('sends the old and new passwords to the implemented self-service endpoint', () => {
        users.ownChangePassword({ password: 'old-test-value', newPassword: 'new-test-value' }).subscribe();
        const request = http.expectOne('/api/Identity/Users/Own/ChangePasswordByPassword');
        expect(request.request.method).toBe('POST');
        expect(request.request.body).toEqual({ password: 'old-test-value', newPassword: 'new-test-value' });
        request.flush({ success: true });
    });

    it('reads and revokes sessions through owner-scoped endpoints', () => {
        users.getOwnTokens().subscribe();
        http.expectOne('/api/Identity/Users/Own/Tokens').flush({ success: true, data: [] });
        TestBed.inject(TokenRepository).terminateOwn('test-session').subscribe();
        const request = http.expectOne('/api/Identity/Tokens/Own/test-session/Terminate');
        expect(request.request.method).toBe('POST');
        request.flush({ success: true });
    });
});

describe('Account forms', () => {
    let injector: Injector;

    beforeEach(() => {
        injector = Injector.create({ providers: [{ provide: TranslateService, useValue: { instant: () => 'fa' } }] });
    });

    it('prevents empty or mismatched passwords from reaching the server', () => {
        const repository = { loading: () => false, ownChangePassword: jasmine.createSpy() };
        const component = new PasswordComponent(injector, repository as any);
        component.submit();
        component.form.setValue({ password: 'old-test-value', newPassword: 'new-test-value', confirmation: 'different' });
        component.submit();
        expect(repository.ownChangePassword).not.toHaveBeenCalled();
    });

    it('clears password fields only after a successful change', () => {
        const repository = { loading: () => false, ownChangePassword: jasmine.createSpy().and.returnValue(of({ success: false })) };
        const component = new PasswordComponent(injector, repository as any);
        spyOn(component, 'success');
        component.form.setValue({ password: 'old-test-value', newPassword: 'new-test-value', confirmation: 'new-test-value' });
        component.submit();
        expect(component.form.controls.password.value).toBe('old-test-value');
        repository.ownChangePassword.and.returnValue(of({ success: true }));
        component.submit();
        expect(component.form.getRawValue()).toEqual({ password: '', newPassword: '', confirmation: '' });
    });

    it('updates the displayed identity after saving without replacing its permission state', () => {
        const repository = { loading: () => false, editOwn: jasmine.createSpy().and.returnValue(of({ success: true, data: { name: 'Updated name' } })) };
        const auth = { identity: { user: { name: 'Original name' }, accessibility: ['existing-access'] } };
        const component = new ProfileComponent(injector, repository as any, auth as any);
        spyOn(component, 'success');
        component.ready = true;
        component.form.setValue({ name: 'Updated name', cellphone: '', email: '', thumbnailFilename: 'avatar.png' });
        component.submit();
        expect(repository.editOwn).toHaveBeenCalledWith({ name: 'Updated name', cellphone: '', email: '', thumbnailFilename: 'avatar.png' });
        expect(auth.identity.user.name).toBe('Updated name');
        expect(auth.identity.accessibility).toEqual(['existing-access']);
    });

    it('marks image changes as unsaved and supports removing the image', () => {
        const component = new ProfileComponent(injector, {} as any, {} as any);
        component.selectImage({ filename: 'photo.png', output: 'uploaded-avatar.png' });
        expect(component.form.controls.thumbnailFilename.value).toBe('uploaded-avatar.png');
        expect(component.form.dirty).toBeTrue();
        component.form.markAsPristine();
        component.removeImage();
        expect(component.form.controls.thumbnailFilename.value).toBe('');
        expect(component.form.dirty).toBeTrue();
    });
});
