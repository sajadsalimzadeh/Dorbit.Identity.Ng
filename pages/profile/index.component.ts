import { Component, Injector } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { PrimengModule } from '@primeng/primeng';
import { PrimengComponent } from '@primeng/components/primeng.component';
import { UserBaseRepository } from '@identity/repositories/user-base.repository';
import { AuthRepository } from '@identity/repositories/auth.repository';
import { ImagePickerEvent } from '@primeng/components/image-picker/index.component';

@Component({
    standalone: true,
    imports: [PrimengModule],
    selector: 'identity-profile',
    templateUrl: './index.component.html',
    styleUrl: '../account-form.scss',
})
export class IndexComponent extends PrimengComponent {
    ready = false;
    loadFailed = false;
    saveFailed = false;
    username = '';
    form = new FormGroup({
        name: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
        cellphone: new FormControl('', { nonNullable: true }),
        email: new FormControl('', { nonNullable: true, validators: [Validators.email] }),
        thumbnailFilename: new FormControl('', { nonNullable: true }),
    });

    constructor(injector: Injector, protected repository: UserBaseRepository, private auth: AuthRepository) {
        super(injector);
    }

    override ngOnInit() {
        super.ngOnInit();
        this.load();
    }

    load() {
        this.ready = false;
        this.loadFailed = false;
        this.subscription.add(this.repository.getOwn().subscribe({
            next: res => {
                if (!res.success || !res.data) {
                    this.loadFailed = true;
                    return;
                }
                this.username = res.data.username;
                this.form.reset({
                    name: res.data.name ?? '', cellphone: res.data.cellphone ?? '',
                    email: res.data.email ?? '', thumbnailFilename: res.data.thumbnailFilename ?? '',
                });
                this.ready = true;
            },
            error: () => this.loadFailed = true,
        }));
    }

    selectImage(event: ImagePickerEvent) {
        this.form.controls.thumbnailFilename.setValue(event.output);
        this.form.controls.thumbnailFilename.markAsDirty();
    }

    removeImage() {
        this.form.controls.thumbnailFilename.setValue('');
        this.form.controls.thumbnailFilename.markAsDirty();
    }

    submit() {
        this.form.markAllAsTouched();
        if (!this.ready || this.form.invalid || this.repository.loading()) return;
        this.saveFailed = false;
        this.subscription.add(this.repository.editOwn(this.form.getRawValue()).subscribe({
            next: res => {
                if (!res.success || !res.data) {
                    this.saveFailed = true;
                    return;
                }
                Object.assign(this.auth.identity.user, res.data);
                this.form.markAsPristine();
                this.success('اطلاعات پروفایل ذخیره شد');
            },
            error: () => this.saveFailed = true,
        }));
    }
}
