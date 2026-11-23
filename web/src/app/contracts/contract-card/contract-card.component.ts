import { Component, input, computed, inject } from '@angular/core';
import { MatCardModule } from "@angular/material/card";
import { MatIconModule } from "@angular/material/icon";
import type { Contract } from '../../models/contract';
import { prettyName } from '../../utils/format';
import { MatProgressBarModule } from "@angular/material/progress-bar";
import { ClockService } from '../../services/clock.service';
import { formatDuration } from '../../utils/time';
import { DatePipe } from "@angular/common";

type Status = "OFFERED" | "ACCEPTED" | "FULFILLED";

@Component({
    imports: [DatePipe, MatCardModule, MatIconModule, MatProgressBarModule],
    selector: 'app-contract-card',
    styleUrl: './contract-card.component.scss',
    templateUrl: './contract-card.component.html',
})
export class ContractCardComponent {
    private clock = inject(ClockService);
    contract = input.required<Contract>();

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

    prettyName = prettyName;
    formatDuration = formatDuration;

    short(symbol: string): string {
        return symbol.split("-").pop() ?? symbol;
    }

    percent(value: number, max: number): number {
        return max > 0 ? (value / max) * 100 : 0;
    }
}
