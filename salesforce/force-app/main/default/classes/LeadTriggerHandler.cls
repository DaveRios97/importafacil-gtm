public with sharing class LeadTriggerHandler {

    private static final Set<String> SCORABLE = new Set<String>{ 'New', 'Nurturing' };

    public static void beforeSave(List<Lead> leads, Map<Id, Lead> oldMap) {
        for (Lead l : leads) {
            // oldMap is null when the leads are new
            if (oldMap != null) {
                keepMaxVideoSeconds(l, oldMap.get(l.Id));
            }

            l.Score__c = LeadScoring.score(l);

            if (l.Score__c >= LeadScoring.MQL_THRESHOLD && SCORABLE.contains(l.Status)) {
                l.Status = 'MQL';
            }
        }
    }

    // Late or repeated events never lower the value (ADR 0003)
    private static void keepMaxVideoSeconds(Lead current, Lead old) {
        if (current.Video_Seconds__c == null || current.Video_Seconds__c < old.Video_Seconds__c) {
            current.Video_Seconds__c = old.Video_Seconds__c;
        }
    }
}