import type { components } from "./api-types";

export type ApiContract = components["schemas"]["Contract"];

export interface Contract extends ApiContract {
    updatedAt: number;
}
