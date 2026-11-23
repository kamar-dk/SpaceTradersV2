import { Component, input, computed, inject, signal } from '@angular/core';
import { MatCardModule } from "@angular/material/card";
import { MatIconModule } from "@angular/material/icon";
import type { Contract } from '../../models/contract';
import { prettyName } from '../../utils/format';
import { MatProgressBarModule } from "@angular/material/progress-bar";
import { ClockService } from '../../services/clock.service';
import { formatDuration } from '../../utils/time';
import { DatePipe } from "@angular/common";
import { MatMenuModule } from '@angular/material/menu';
import { MatButtonModule } from '@angular/material/button';
import { ContractService } from '../../services/contract.service';
import { HttpErrorResponse } from '@angular/common/http';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';

type Status = "OFFERED" | "ACCEPTED" | "FULFILLED";

@Component({
    imports: [DatePipe, MatCardModule, MatIconModule, MatProgressBarModule, MatMenuModule, MatButtonModule, MatSnackBarModule],
    selector: 'app-contract-card',
    styleUrl: './contract-card.component.scss',
    templateUrl: './contract-card.component.html',
})
export class ContractCardComponent {
    private clock = inject(ClockService);
    private contractService = inject(ContractService);
    private snackBar = inject(MatSnackBar);
    contract = input.required<Contract>();

    busy = signal(false);

    status = computed(() => {
        const c = this.contract();
        return c.fulfilled ? "FULFILLED" : c.accepted ? "ACCEPTED" : "OFFERED";
    });

    // Total pay: up front + on completion
    totalPay = computed(() => {
        const p = this.contract().terms.payment;
        return p.onAccepted + p.onFulfilled;
    });

    // The deadline that matters right now: to accept (offered) or to finish (accepted)
    activeDeadline = computed(() => {
        const c = this.contract();
        if (c.fulfilled) return undefined;
        return c.accepted ? c.terms.deadline : (c.deadlineToAccept ?? undefined);
    });

    deadlineLabel = computed(() => (this.contract().accepted ? "Due" : "Accept by"));

    // Seconds left until that deadline, counting down every second
    timeLeft = computed(() => {
        const d = this.activeDeadline();
        return d ? (new Date(d).getTime() - this.clock.now()) / 1000 : undefined;
    });

    canFulfill = computed(() =>
        (this.contract().terms.deliver ?? []).every((d) => d.unitsFulfilled >= d.unitsRequired),
    );

    prettyName = prettyName;
    formatDuration = formatDuration;

    short(symbol: string): string {
        return symbol.split("-").pop() ?? symbol;
    }

    percent(value: number, max: number): number {
        return max > 0 ? (value / max) * 100 : 0;
    }

    accept(): void {
        this.run(() => this.contractService.accept(this.contract().id));
    }

    fulfill(): void {
        this.run(() => this.contractService.fulfill(this.contract().id));
    }

    private async run(action: () => Promise<void>): Promise<void> {
        this.busy.set(true);
        try {
            await action();
        } catch (e) {
            const message = e instanceof HttpErrorResponse ? (e.error?.error ?? e.message) : String(e);
            this.snackBar.open(message, "OK", { duration: 5000 });
        } finally {
            this.busy.set(false);
        }
    }
}
