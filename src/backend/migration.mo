import List "mo:core/List";
import Map "mo:core/Map";
import Nat8 "mo:core/Nat8";
import Time "mo:core/Time";
import Principal "mo:core/Principal";

module {
  type Id = Text;
  type TransactionType = { #credit; #debit };
  type GSTRRecordType = { #input; #output };

  type Transaction = {
    id : Id;
    date : Time.Time;
    description : Text;
    amount : Float;
    transactionType : TransactionType;
    category : ?Text;
  };

  type BankAccount = {
    id : Id;
    name : Text;
    openingBalance : Float;
    financialYearId : Id;
  };

  type FinancialYear = {
    id : Id;
    startYear : Nat;
    endYear : Nat;
    startDate : Time.Time;
    endDate : Time.Time;
  };

  type OldGSTRRecord = {
    id : Id;
    recordType : GSTRRecordType;
    amount : Float;
    description : Text;
    date : ?Time.Time;
  };

  type CGSTSGST = {
    cgst : Float;
    sgst : Float;
  };

  type NewGSTRRecord = {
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

  type UserProfile = {
    name : Text;
  };

  type ClientSummary = {
    id : Principal;
    profile : UserProfile;
  };

  type ClientFinancialYear = {
    financialYear : FinancialYear;
    bankAccounts : [BankAccount];
    transactions : [Transaction];
    gstRecords : [NewGSTRRecord];
  };

  type ClientDetailedView = {
    profile : UserProfile;
    financialYears : [ClientFinancialYear];
  };

  // Old Actor type
  type OldActor = {
    transactionsStore : Map.Map<Principal, List.List<Transaction>>;
    bankAccountsStore : Map.Map<Principal, List.List<BankAccount>>;
    financialYearsStore : Map.Map<Principal, List.List<FinancialYear>>;
    gstRecordsStore : Map.Map<Principal, List.List<OldGSTRRecord>>;
    userProfiles : Map.Map<Principal, UserProfile>;
  };

  // New Actor Type
  type NewActor = {
    transactionsStore : Map.Map<Principal, List.List<Transaction>>;
    bankAccountsStore : Map.Map<Principal, List.List<BankAccount>>;
    financialYearsStore : Map.Map<Principal, List.List<FinancialYear>>;
    gstRecordsStore : Map.Map<Principal, List.List<NewGSTRRecord>>;
    userProfiles : Map.Map<Principal, UserProfile>;
  };

  public func run(old : OldActor) : NewActor {
    let newGstRecordStore = old.gstRecordsStore.map<Principal, List.List<OldGSTRRecord>, List.List<NewGSTRRecord>>(
      func(_key, oldGstRecordList) {
        oldGstRecordList.map<OldGSTRRecord, NewGSTRRecord>(
          func(oldGstRecord) {
            {
              id = oldGstRecord.id;
              recordType = oldGstRecord.recordType;
              gstin = null;
              date = switch (oldGstRecord.date) {
                case (null) { 0 };
                case (?d) { d };
              };
              hsnCode = null;
              gstRate = null; // No mapping intended
              description = oldGstRecord.description;
              taxableAmount = ?oldGstRecord.amount;
              cgstsSgst = null;
              igst = null;
            };
          }
        );
      }
    );

    {
      old with
      gstRecordsStore = newGstRecordStore;
    };
  };
};
