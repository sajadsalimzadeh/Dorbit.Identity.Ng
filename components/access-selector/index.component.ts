import { CommonModule } from '@angular/common';
import { Component, forwardRef, Injector, Input, OnChanges } from '@angular/core';
import { FormsModule, NG_VALUE_ACCESSOR } from '@angular/forms';
import { Access } from '@identity/contracts/access';
import { AccessRepository } from '@identity/repositories/access.repository';
import { translateAccessName } from '@identity/utils/access-name';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { PrimengControlComponent } from '@primeng/components/primeng-control.component';
import { TreeNode } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { CheckboxModule } from 'primeng/checkbox';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { TabsModule } from 'primeng/tabs';
import { TreeTableModule } from 'primeng/treetable';

@Component({
    standalone: true,
    imports: [CommonModule, FormsModule, TranslateModule, ButtonModule, CheckboxModule, DialogModule, InputTextModule, TabsModule, TreeTableModule],
    selector: 'app-access-selector',
    templateUrl: './index.component.html',
    styleUrl: './index.component.scss',
    providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => AccessSelectorComponent), multi: true }],
})
export class AccessSelectorComponent extends PrimengControlComponent<string[]> implements OnChanges {
    @Input() label = 'access-selector.label';
    @Input() filterBy: string[] = [];
    @Input() placeholder = 'access-selector.placeholder';

    dialogVisible = false;
    loading = false;
    loadError = false;
    search = '';
    activeRoot = '';
    roots: TreeNode<Access>[] = [];
    visibleNodes: TreeNode<Access>[] = [];
    draft = new Map<string, string>();
    private accesses: Access[] = [];
    private accessNames = new Map<string, string>();

    constructor(injector: Injector, protected accessRepository: AccessRepository, private translateService: TranslateService) { super(injector); }
    override ngOnInit() {
        this.subscription.add(this.translateService.onLangChange.subscribe(() => this.updateVisibleNodes()));
        this.load();
    }
    ngOnChanges() { this.buildRoots(); }

    override writeValue(value: string[] | undefined): void {
        super.writeValue(value ? [...value] : []);
        if (this.dialogVisible) this.resetDraft();
    }
    override setDisabledState(disabled: boolean): void {
        super.setDisabledState(disabled);
        if (disabled) this.dialogVisible = false;
    }
    get summary(): string {
        const count = this.value?.length ?? 0;
        return count ? this.translateService.instant('access-selector.summary', { count: this.formatCount(count) })
            : this.translateService.instant(this.placeholder);
    }
    formatCount(count: number): string {
        return count.toLocaleString(this.translateService.getCurrentLang() || this.translateService.getFallbackLang() || 'en-GB');
    }
    get selectedItems(): { name: string; description: string }[] {
        return [...this.draft.values()].map(name => ({ name, description: this.description(name) }));
    }
    description(name: string): string {
        return translateAccessName(this.accessNames.get(name.toLowerCase()) ?? name, this.translateService);
    }

    load(): void {
        if (this.loading) return;
        this.loading = true;
        this.loadError = false;
        this.subscription.add(this.accessRepository.getAll().subscribe({
            next: result => {
                this.loading = false;
                if (!result.success) { this.loadError = true; return; }
                this.accesses = result.data ?? [];
                this.accessNames = new Map(this.accesses.map(access => [access.name.toLowerCase(), access.name]));
                this.buildRoots();
            },
            error: () => { this.loading = false; this.loadError = true; },
        }));
    }
    open(): void {
        if (this.isDisabled) return;
        this.resetDraft();
        this.search = '';
        this.updateVisibleNodes();
        this.dialogVisible = true;
    }
    toggle(name: string, selected: boolean): void {
        if (this.isDisabled) return;
        const key = name.toLowerCase();
        if (selected) this.draft.set(key, name);
        else this.draft.delete(key);
    }
    confirm(): void {
        if (this.isDisabled || this.loading || this.loadError) return;
        this.value = [...this.draft.values()];
        this.onChange?.([...this.value]);
        this.dialogVisible = false;
    }
    touched(): void { this.onTouched?.(); }
    selectRoot(value: string | number | undefined): void {
        this.activeRoot = String(value ?? '');
        this.updateVisibleNodes();
    }
    updateVisibleNodes(): void {
        const root = this.roots.find(node => node.key === this.activeRoot);
        const term = this.search.trim().toLowerCase();
        const filter = (node: TreeNode<Access>, includeChildren = false): TreeNode<Access> | undefined => {
            const name = node.data?.name ?? '';
            const matches = includeChildren || !term || (this.description(name) + ' ' + name).toLowerCase().includes(term);
            const children = (node.children ?? []).map(child => filter(child, matches)).filter((child): child is TreeNode<Access> => !!child);
            if (!matches && !children.length) return undefined;
            return { ...node, children, expanded: term ? true : node.expanded };
        };
        const filtered = root ? filter(root) : undefined;
        this.visibleNodes = filtered ? [filtered] : [];
    }
    private resetDraft(): void {
        this.draft = new Map((this.value ?? []).map(name => [name.toLowerCase(), name]));
    }
    private buildRoots(): void {
        const nodes = new Map(this.accesses.map(access => [access.id, {
            key: access.id, data: access, children: [], expanded: !access.parentId,
        } as TreeNode<Access>]));
        for (const access of this.accesses) {
            if (access.parentId) nodes.get(access.parentId)?.children?.push(nodes.get(access.id)!);
        }
        const filters = this.filterBy.map(name => name.toLowerCase());
        this.roots = this.accesses.filter(access => !access.parentId && (!filters.length || filters.includes(access.name.toLowerCase())))
            .map(access => nodes.get(access.id)!);
        if (!this.roots.some(root => root.key === this.activeRoot)) {
            this.activeRoot = this.roots.find(root => root.data?.name.toLowerCase() === 'roles')?.key ?? this.roots[0]?.key ?? '';
        }
        this.updateVisibleNodes();
    }
}
