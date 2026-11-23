import { Injectable, inject } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import type { Observable } from "rxjs";
import type { Agent } from "../models/agent";
import type { Waypoint } from "../models/waypoint";
import type { ApiShip, ShipNav, ShipFuel } from "../models/ship";
import type { Market, MarketTransaction } from "../models/market";
import type { Shipyard } from "../models/shipyard";
import type { ApiContract } from "../models/contract";

@Injectable({ providedIn: "root" })
export class ApiService {
    private http = inject(HttpClient);

    getAgent(): Observable<Agent> {
        return this.http.get<Agent>("/api/agent");
    }

    getWaypoints(system: string): Observable<Waypoint[]> {
        return this.http.get<Waypoint[]>("/api/waypoints", { params: { system } });
    }

    getShips(): Observable<ApiShip[]> {
        return this.http.get<ApiShip[]>("/api/ships");
    }

    orbit(ship: string): Observable<{ nav: ShipNav }> {
        return this.http.post<{ nav: ShipNav }>(`/api/ships/${ship}/orbit`, null);
    }

    dock(ship: string): Observable<{ nav: ShipNav }> {
        return this.http.post<{ nav: ShipNav }>(`/api/ships/${ship}/dock`, null);
    }

    getMarkets(system: string): Observable<Market[]> {
        return this.http.get<Market[]>("/api/markets", { params: { system } });
    }

    getShipyards(system: string): Observable<Shipyard[]> {
        return this.http.get<Shipyard[]>("/api/shipyards", { params: { system } });
    }

    getContracts(): Observable<ApiContract[]> {
        return this.http.get<ApiContract[]>("/api/contracts");
    }

    acceptContract(id: string): Observable<{ agent: Agent; contract: ApiContract }> {
        return this.http.post<{ agent: Agent; contract: ApiContract }>(`/api/contracts/${id}/accept`, null);
    }

    negotiateContract(ship: string): Observable<{ contract: ApiContract }> {
        return this.http.post<{ contract: ApiContract }>(`/api/ships/${ship}/negotiate`, null);
    }

    fulfillContract(id: string): Observable<{ agent: Agent; contract: ApiContract }> {
        return this.http.post<{ agent: Agent; contract: ApiContract }>(`/api/contracts/${id}/fulfill`, null);
    }

    refuel(ship: string): Observable<{ agent: Agent; fuel: ShipFuel; transaction: MarketTransaction }> {
        return this.http.post<{ agent: Agent; fuel: ShipFuel; transaction: MarketTransaction }>(`/api/ships/${ship}/refuel`, null);
    }
}
