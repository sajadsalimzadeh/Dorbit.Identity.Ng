import { Injectable } from '@angular/core';
import { IModuleService } from '@app/services/module.service';
import { MenuItem } from '@app/contracts/menu';

@Injectable()
export class ModuleService implements IModuleService {
    order = 90;
    name = 'حساب کاربری';
    icon = 'far fa-user';

    async getMainMenus(): Promise<MenuItem[]> {
        return [];
    }

    async getProfileMenus(): Promise<MenuItem[]> {
        return [
            { text: 'پروفایل من', icon: 'far fa-user', link: '/account/profile', order: 10 },
            { text: 'تغییر گذرواژه', icon: 'far fa-key', link: '/account/password', order: 20 },
            { text: 'نشست‌های فعال', icon: 'far fa-desktop', link: '/account/sessions', order: 30 },
        ];
    }

    async getSettingComponent(): Promise<any> {
        return null;
    }
}
