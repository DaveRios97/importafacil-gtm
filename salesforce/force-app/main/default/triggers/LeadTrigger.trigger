trigger LeadTrigger on Lead (before insert, before update) {
    Set<String> scorable  = new Set<String>{'New', 'Nurturing'};

    for (Lead l : Trigger.new) {
        // Keep the highest value: late or repeated events never lower it (ADR 0003)
        if (Trigger.isUpdate) {
            Lead old = Trigger.oldMap.get(l.Id);
            if (l.Video_Seconds__c == null || l.Video_Seconds__c < old.Video_Seconds__c) {
                l.Video_Seconds__c = old.Video_Seconds__c;
            }
        }

        l.Score__c = LeadScoring.score(l);

        if (l.Score__c >= LeadScoring.MQL_THRESHOLD && scorable.contains(l.Status)){
            l.Status = 'MQL';
        }
    }
}