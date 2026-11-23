import { Component, inject } from '@angular/core';
import { ApiService } from '../../services/api.service';
import { toSignal } from '@angular/core/rxjs-interop';
import { ContractCardComponent } from '../contract-card/contract-card.component';
import { ContractService } from '../../services/contract.service';

@Component({
    imports: [ContractCardComponent],
    selector: 'app-contract-page',
    styleUrl: './contract-page.component.scss',
    templateUrl: './contract-page.component.html',
})
export class ContractPageComponent {
    private api = inject(ApiService);

    contracts = inject(ContractService).contracts;
}
