export interface TokenResponse {
    csrf: string;
    key: string;
}

export interface Token {
    id: string;
    creationTime: string;
    expireTime: string;
    tokenInfo: TokenInfo;
    state: TokenState;
    isApiToken: boolean;
}

export enum TokenState {
    Terminated = -2,
    Blocked = -1,
    Valid = 1,
}

export const TokenStates = {
    [TokenState.Terminated]: 'users.tokens.states.terminated',
    [TokenState.Blocked]: 'users.tokens.states.blocked',
    [TokenState.Valid]: 'users.tokens.states.valid',
}

export interface TokenInfo {
    device?: ClientInfoVersion;
    os?: ClientInfoVersion;
    browser?: ClientInfoVersion;
}

export interface ClientInfoVersion {
    family?: string;
    major?: string;
    minor?: string;
    patch?: string;
}
