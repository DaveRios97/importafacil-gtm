trigger LeadTrigger on Lead (before insert, before update, after insert, after update) {
    if (Trigger.isBefore) {
        LeadTriggerHandler.beforeSave(Trigger.new, Trigger.oldMap);
    } else {
        LeadTriggerHandler.afterSave(Trigger.new, Trigger.oldMap);
    }
}