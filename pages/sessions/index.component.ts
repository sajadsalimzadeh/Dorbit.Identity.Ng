import { Component, Injector } from '@angular/core';
import { PrimengModule } from '@primeng/primeng';
import { PrimengComponent } from '@primeng/components/primeng.component';
import { CustomTableColumn } from '@primeng/components/custom-table/contracts';
import { DateJalaliPipe } from '@framework/pipes/date-jalali.pipe';
import { UserBaseRepository } from '@identity/repositories/user-base.repository';
import { TokenRepository } from '@identity/repositories/token.repository';
import { Token } from '@identity/contracts/token';

@Component({
    standalone: true,
    imports: [PrimengModule, DateJalaliPipe],
    selector: 'identity-sessions',
    templateUrl: './index.component.html',
})
export class IndexComponent extends PrimengComponent {
    items: Token[] = [];
    loadFailed = false;
    terminatingId?: string;
    columns: CustomTableColumn<Token>[] = [
        { header: 'مرورگر / دستگاه', field: 'tokenInfo', templateName: 'client' },
        { header: 'نوع نشست', field: 'isApiToken', templateName: 'kind' },
        { header: 'زمان ایجاد', field: 'creationTime', templateName: 'created' },
        { header: 'زمان انقضا', field: 'expireTime', templateName: 'expires' },
    ];

    constructor(injector: Injector, protected repository: UserBaseRepository, private tokens: TokenRepository) {
        super(injector);
    }

    override ngOnInit() {
        super.ngOnInit();
        this.load();
    }

    load() {
        this.loadFailed = false;
        this.subscription.add(this.repository.getOwnTokens().subscribe({
            next: res => {
                this.loadFailed = !res.success;
                if (res.success) this.items = (res.data ?? []).sort((a, b) => b.creationTime.localeCompare(a.creationTime));
            },
            error: () => this.loadFailed = true,
        }));
    }

    terminate(item: Token) {
        this.confirmationService.confirm({
            header: 'بستن نشست',
            message: 'این نشست بسته شود؟ اگر متعلق به همین مرورگر باشد، برای ادامه باید دوباره وارد شوید.',
            acceptLabel: 'بستن نشست',
            rejectLabel: 'انصراف',
            accept: () => {
                if (this.terminatingId) return;
                this.terminatingId = item.id;
                this.subscription.add(this.tokens.terminateOwn(item.id).subscribe({
                    next: res => {
                        this.terminatingId = undefined;
                        if (!res.success) return;
                        this.items = this.items.filter(x => x.id !== item.id);
                        this.success('نشست بسته شد');
                        this.load();
                    },
                    error: () => this.terminatingId = undefined,
                }));
            },
        });
    }
}
