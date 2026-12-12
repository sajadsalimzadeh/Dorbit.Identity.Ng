import { Pipe, PipeTransform } from "@angular/core";
import { AuthRepository } from "@identity/repositories/auth.repository";

@Pipe({
    name: 'auth',
    standalone: true
})
export class AuthPipe implements PipeTransform {

    constructor(private authRepository: AuthRepository) {
    }

    transform(value: string | string[] | undefined, match: 'exact' | 'prefix' = 'exact'): boolean {
        if(typeof value === 'undefined') return false;
        if (match === 'prefix') {
            const identity = this.authRepository.identity;
            const prefixes = (typeof value === 'string' ? [value] : value).map(x => x.toLowerCase());
            return identity.isFullAccess || identity.accessibility.some(access => prefixes.some(prefix => access.toLowerCase().startsWith(prefix)));
        }
        else if(typeof value === 'string') return this.authRepository.hasAccess(value.toLowerCase());
        return value.some(x => this.authRepository.hasAccess(x.toLowerCase()));
    }
}
