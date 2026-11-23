import { Injectable, computed, inject, signal } from "@angular/core";
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";
import { EMPTY, catchError, firstValueFrom, map, switchMap, timer } from "rxjs";
import { ApiService } from "./api.service";
import { AgentService } from "./agent.service";
import type { ApiContract, Contract } from "../models/contract";

const REFRESH_MS = 60_000;

@Injectable({ providedIn: "root" })
export class ContractService {
    private api = inject(ApiService);
    private agentService = inject(AgentService);

    private store = signal(new Map<string, Contract>());

    contracts = computed(() => [...this.store().values()]);

    loaded = signal(false);

    constructor() {
        timer(0, REFRESH_MS)
            .pipe(
                switchMap(() => {
                    const requestedAt = Date.now();
                    return this.api.getContracts().pipe(
                        map((contracts) => ({ contracts, requestedAt })),
                        catchError(() => EMPTY),
                    );
                }),
                takeUntilDestroyed(),
            )
            .subscribe(({ contracts, requestedAt }) => this.replaceAll(contracts, requestedAt));
    }

    get(id: string): Contract | undefined {
        return this.store().get(id);
    }

    private replaceAll(fresh: ApiContract[], requestedAt: number): void {
        this.store.update((old) => {
            const next = new Map<string, Contract>();
            for (const contract of fresh) {
                const current = old.get(contract.id);
                const keepCurrent = current !== undefined && current.updatedAt > requestedAt;
                next.set(contract.id, keepCurrent ? current : { ...contract, updatedAt: requestedAt });
            }
            return next;
        });
        this.loaded.set(true);
    }

    patch(id: string, changes: Partial<ApiContract>): void {
        this.store.update((old) => {
            const contract = old.get(id);
            if (!contract) return old;

            const next = new Map(old);
            next.set(id, { ...contract, ...changes, updatedAt: Date.now() });
            return next;
        })
    }

    private upsert(contract: ApiContract): void {
        this.store.update((old) => new Map(old).set(contract.id, { ...contract, updatedAt: Date.now() }));
    }

    async accept(id: string): Promise<void> {
        const { agent, contract } = await firstValueFrom(this.api.acceptContract(id));
        this.patch(contract.id, contract);
        this.agentService.setCredits(agent.credits);
    }

    async negotiate(ship: string): Promise<void> {
        const { contract } = await firstValueFrom(this.api.negotiateContract(ship));
        this.upsert(contract);
    }

    async fulfill(id: string): Promise<void> {
        const { agent, contract } = await firstValueFrom(this.api.fulfillContract(id));
        this.upsert(contract);
        this.agentService.setCredits(agent.credits);
    }
}
