import Map "mo:core/Map";
import List "mo:core/List";
import Array "mo:core/Array";
import Time "mo:core/Time";
import Iter "mo:core/Iter";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";
import Migration "migration";
import Nat8 "mo:core/Nat8";

(with migration = Migration.run)
actor {
  // Core types
  public type Id = Text;
  public type TransactionType = { #credit; #debit };
  public type GSTRRecordType = { #input; #output };

  public type Transaction = {
    id : Id;
    date : Time.Time;
    description : Text;
    amount : Float;
    transactionType : TransactionType;
    category : ?Text;
  };

  public type BankAccount = {
    id : Id;
    name : Text;
    openingBalance : Float;
    financialYearId : Id;
  };

  public type FinancialYear = {
    id : Id;
    startYear : Nat;
    endYear : Nat;
    startDate : Time.Time;
    endDate : Time.Time;
  };

  public type CGSTSGST = {
    cgst : Float;
    sgst : Float;
  };

  public type GSTRRecord = {
    id : Id;
    recordType : GSTRRecordType;
    gstin : ?Text;
    date : Time.Time;
    hsnCode : ?Text;
    gstRate : ?Nat8;
    description : Text;
    taxableAmount : ?Float;
    cgstsSgst : ?CGSTSGST;
    igst : ?Float;
  };

  public type UserProfile = {
    name : Text;
  };

  public type ClientSummary = {
    id : Principal;
    profile : UserProfile;
  };

  public type ClientFinancialYear = {
    financialYear : FinancialYear;
    bankAccounts : [BankAccount];
    transactions : [Transaction];
    gstRecords : [GSTRRecord];
  };

  public type ClientDetailedView = {
    profile : UserProfile;
    financialYears : [ClientFinancialYear];
  };

  // Initialize the access control state and authorization system
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // Persistent stores for core data
  let transactionsStore = Map.empty<Principal, List.List<Transaction>>();
  let bankAccountsStore = Map.empty<Principal, List.List<BankAccount>>();
  let financialYearsStore = Map.empty<Principal, List.List<FinancialYear>>();
  let gstRecordsStore = Map.empty<Principal, List.List<GSTRRecord>>();
  let userProfiles = Map.empty<Principal, UserProfile>();

  // Helper functions
  func ensureAuthenticated(caller : Principal) {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can perform this action");
    };
  };

  // User Profile Management
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Bank Transactions
  public shared ({ caller }) func addTransactions(transactions : [Transaction]) : async () {
    ensureAuthenticated(caller);

    let existingTransactions = switch (transactionsStore.get(caller)) {
      case (null) { List.empty<Transaction>() };
      case (?t) { t };
    };

    existingTransactions.addAll(transactions.values());
    transactionsStore.add(caller, existingTransactions);
  };

  public query ({ caller }) func getTransactions() : async [Transaction] {
    ensureAuthenticated(caller);

    switch (transactionsStore.get(caller)) {
      case (null) { [] };
      case (?transactions) {
        transactions.toArray();
      };
    };
  };

  // Financial Years
  public shared ({ caller }) func createFinancialYear(financialYear : FinancialYear) : async () {
    ensureAuthenticated(caller);

    let existingYears = switch (financialYearsStore.get(caller)) {
      case (null) { List.empty<FinancialYear>() };
      case (?years) { years };
    };

    existingYears.add(financialYear);
    financialYearsStore.add(caller, existingYears);
  };

  public query ({ caller }) func getFinancialYears() : async [FinancialYear] {
    ensureAuthenticated(caller);

    switch (financialYearsStore.get(caller)) {
      case (null) { [] };
      case (?years) {
        years.toArray();
      };
    };
  };

  // Bank Accounts
  public shared ({ caller }) func createBankAccount(account : BankAccount) : async () {
    ensureAuthenticated(caller);

    let existingAccounts = switch (bankAccountsStore.get(caller)) {
      case (null) { List.empty<BankAccount>() };
      case (?accounts) { accounts };
    };

    existingAccounts.add(account);
    bankAccountsStore.add(caller, existingAccounts);
  };

  public query ({ caller }) func getBankAccounts() : async [BankAccount] {
    ensureAuthenticated(caller);

    switch (bankAccountsStore.get(caller)) {
      case (null) { [] };
      case (?accounts) {
        accounts.toArray();
      };
    };
  };

  // GST Records
  public shared ({ caller }) func addGSTRRecords(gstRecords : [GSTRRecord]) : async () {
    ensureAuthenticated(caller);

    let existingRecords = switch (gstRecordsStore.get(caller)) {
      case (null) { List.empty<GSTRRecord>() };
      case (?records) { records };
    };

    existingRecords.addAll(gstRecords.values());
    gstRecordsStore.add(caller, existingRecords);
  };

  public query ({ caller }) func getGSTRRecords() : async [GSTRRecord] {
    ensureAuthenticated(caller);

    switch (gstRecordsStore.get(caller)) {
      case (null) { [] };
      case (?records) {
        records.toArray();
      };
    };
  };

  // Balance Calculations
  public query ({ caller }) func computeClosingBalance(accountId : Id, financialYearId : Id) : async Float {
    ensureAuthenticated(caller);

    let transactions = switch (transactionsStore.get(caller)) {
      case (null) { return 0.0 };
      case (?t) { t };
    };

    let matchingTransactions = transactions.filter(
      func(transaction) { transaction.description.contains(#text accountId) }
    );

    let totalCredits = matchingTransactions.filter(
      func(transaction) { transaction.transactionType == #credit }
    ).foldLeft(0.0, func(total, transaction) { total + transaction.amount });

    let totalDebits = matchingTransactions.filter(
      func(transaction) { transaction.transactionType == #debit }
    ).foldLeft(0.0, func(total, transaction) { total + transaction.amount });

    let openingBalance = switch (bankAccountsStore.get(caller)) {
      case (null) { 0.0 };
      case (?accounts) {
        let matchingAccounts = accounts.filter(
          func(account) { account.financialYearId == financialYearId }
        );
        if (matchingAccounts.size() > 0) {
          matchingAccounts.at(0).openingBalance;
        } else {
          0.0;
        };
      };
    };

    openingBalance + totalCredits - totalDebits;
  };

  // GST Totals
  public query ({ caller }) func getTotalForGSTRRecordType(recordType : GSTRRecordType) : async Float {
    ensureAuthenticated(caller);

    let records = switch (gstRecordsStore.get(caller)) {
      case (null) { return 0.0 };
      case (?records) { records };
    };

    let filteredRecords = records.filter(
      func(record) { record.recordType == recordType }
    );

    filteredRecords.foldLeft(
      0.0,
      func(total, record) {
        let amount = switch (record.taxableAmount) {
          case (null) { 0.0 };
          case (?amount) { amount };
        };
        total + amount;
      },
    );
  };

  // ADMIN-ONLY FUNCTIONS

  public query ({ caller }) func getAllClientOverviews() : async [ClientSummary] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can perform this action");
    };

    let summaries = List.empty<ClientSummary>();

    for ((id, profile) in userProfiles.entries()) {
      summaries.add({
        id;
        profile;
      });
    };

    summaries.toArray();
  };

  public query ({ caller }) func getClientDetailedView(clientId : Principal) : async ?ClientDetailedView {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can perform this action");
    };

    switch (userProfiles.get(clientId)) {
      case (null) { null };
      case (?profile) {
        let financialYears = switch (financialYearsStore.get(clientId)) {
          case (null) { List.empty<FinancialYear>() };
          case (?years) { years };
        };
        let bankAccounts = switch (bankAccountsStore.get(clientId)) {
          case (null) { List.empty<BankAccount>() };
          case (?accounts) { accounts };
        };
        let transactions = switch (transactionsStore.get(clientId)) {
          case (null) { List.empty<Transaction>() };
          case (?transactions) { transactions };
        };
        let gstRecords = switch (gstRecordsStore.get(clientId)) {
          case (null) { List.empty<GSTRRecord>() };
          case (?records) { records };
        };

        let detailedFinancialYears = List.empty<ClientFinancialYear>();

        for (year in financialYears.values()) {
          let accountsForYear = bankAccounts.filter(
            func(account) { account.financialYearId == year.id }
          );

          let transactionsForYear = transactions.filter(
            func(transaction) { true }
          );

          let gstRecordsForYear = gstRecords.filter(
            func(record) { true }
          );

          detailedFinancialYears.add({
            financialYear = year;
            bankAccounts = accountsForYear.toArray();
            transactions = transactionsForYear.toArray();
            gstRecords = gstRecordsForYear.toArray();
          });
        };

        ?{
          profile;
          financialYears = detailedFinancialYears.toArray();
        };
      };
    };
  };
};
