import { Routes } from "@angular/router";
import { hqSystemGuard } from "./guards/hq-system.guard";
import { ShipsPageComponent } from "./ships/ships-page/ships-page.component";
import { MapPageComponent } from "./map/map-page/map-page.component";
import { ContractPageComponent } from "./contracts/contract-page/contract-page.component";

export const routes: Routes = [
    { path: "", redirectTo: "map", pathMatch: "full" },
    { path: "map", canActivate: [hqSystemGuard], children: [] },
    { path: "map/:system", component: MapPageComponent },
    { path: "ships", component: ShipsPageComponent },
    { path: "contracts", component: ContractPageComponent}
];