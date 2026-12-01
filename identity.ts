import {ModuleWithProviders, NgModule} from "@angular/core";
import { MODULE_SERVICE } from '@app/app.config';
import { ModuleService } from './services/module.service';


@NgModule({
    imports: [
    ],
    exports: [

    ],
    declarations: [

    ],
})
export class IdentityModule {
    static forRoot(): ModuleWithProviders<IdentityModule> {
        return {
            ngModule: IdentityModule,
            providers: [{ provide: MODULE_SERVICE, useClass: ModuleService, multi: true }],
        };
    }
}
