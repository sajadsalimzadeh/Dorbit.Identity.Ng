import {ModuleWithProviders, NgModule} from "@angular/core";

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
            providers: [],
        };
    }
}
