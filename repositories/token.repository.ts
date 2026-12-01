import {Injectable, Injector} from '@angular/core';
import {CommandResult} from '@framework/contracts/results';
import {BASE_API_URL_IDENTITY} from "../configs";
import {BaseApiRepository} from '@framework/repositories/base-api.repository';

@Injectable({providedIn: 'root'})
export class TokenRepository extends BaseApiRepository {


    constructor(injector: Injector) {
        super(injector, injector.get(BASE_API_URL_IDENTITY), 'Tokens');
    }

    terminate(id: string) {
        return this.http.post<CommandResult>(`${id}/terminate`, {});
    }

    terminateOwn(id: string) {
        return this.http.post<CommandResult>(`Own/${id}/Terminate`, {});
    }
}
