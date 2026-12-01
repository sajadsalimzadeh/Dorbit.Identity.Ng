import { Component, Injector } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { PrimengModule } from '@primeng/primeng';
import { PrimengComponent } from '@primeng/components/primeng.component';
import { UserBaseRepository } from '@identity/repositories/user-base.repository';

@Component({
    standalone: true,
    imports: [PrimengModule],
    selector: 'identity-password',
    templateUrl: './index.component.html',
    styleUrl: '../account-form.scss',
})
export class IndexComponent extends PrimengComponent {
    saveFailed = false;
    form = new FormGroup({
        password: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
        newPassword: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
        confirmation: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    }, { validators: group => group.get('newPassword')?.value === group.get('confirmation')?.value ? null : { mismatch: true } });

    constructor(injector: Injector, protected repository: UserBaseRepository) {
        super(injector);
    }

    submit() {
        this.form.markAllAsTouched();
        if (this.form.invalid || this.repository.loading()) return;
        this.saveFailed = false;
        const { password, newPassword } = this.form.getRawValue();
        this.subscription.add(this.repository.ownChangePassword({ password, newPassword }).subscribe({
            next: res => {
                if (!res.success) {
                    this.saveFailed = true;
                    return;
                }
                this.form.reset();
                this.success('گذرواژه با موفقیت تغییر کرد');
            },
            error: () => this.saveFailed = true,
        }));
    }
}
