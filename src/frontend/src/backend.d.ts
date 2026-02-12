import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface BankAccount {
    id: Id;
    name: string;
    financialYearId: Id;
    openingBalance: number;
}
export type Time = bigint;
export interface FinancialYear {
    id: Id;
    startYear: bigint;
    endDate: Time;
    endYear: bigint;
    startDate: Time;
}
export interface ClientDetailedView {
    financialYears: Array<ClientFinancialYear>;
    profile: UserProfile;
}
export interface GSTRRecord {
    id: Id;
    cgstsSgst?: CGSTSGST;
    taxableAmount?: number;
    date: Time;
    igst?: number;
    description: string;
    recordType: GSTRRecordType;
    hsnCode?: string;
    gstin?: string;
    gstRate?: number;
}
export interface CGSTSGST {
    cgst: number;
    sgst: number;
}
export interface Transaction {
    id: Id;
    transactionType: TransactionType;
    date: Time;
    description: string;
    category?: string;
    amount: number;
}
export interface ClientFinancialYear {
    financialYear: FinancialYear;
    gstRecords: Array<GSTRRecord>;
    bankAccounts: Array<BankAccount>;
    transactions: Array<Transaction>;
}
export type Id = string;
export interface ClientSummary {
    id: Principal;
    profile: UserProfile;
}
export interface UserProfile {
    name: string;
}
export enum GSTRRecordType {
    output = "output",
    input = "input"
}
export enum TransactionType {
    credit = "credit",
    debit = "debit"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addGSTRRecords(gstRecords: Array<GSTRRecord>): Promise<void>;
    addTransactions(transactions: Array<Transaction>): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    computeClosingBalance(accountId: Id, financialYearId: Id): Promise<number>;
    createBankAccount(account: BankAccount): Promise<void>;
    createFinancialYear(financialYear: FinancialYear): Promise<void>;
    getAllClientOverviews(): Promise<Array<ClientSummary>>;
    getBankAccounts(): Promise<Array<BankAccount>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getClientDetailedView(clientId: Principal): Promise<ClientDetailedView | null>;
    getFinancialYears(): Promise<Array<FinancialYear>>;
    getGSTRRecords(): Promise<Array<GSTRRecord>>;
    getTotalForGSTRRecordType(recordType: GSTRRecordType): Promise<number>;
    getTransactions(): Promise<Array<Transaction>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
}
