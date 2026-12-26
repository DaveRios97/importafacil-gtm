public with sharing class SendNurtureJob implements Queueable, Database.AllowsCallouts {

    public class NurtureException extends Exception {}

    private final Set<Id> leadIds;

    public SendNurtureJob(Set<Id> leadIds) {
        this.leadIds = leadIds;
    }

    public void execute(QueueableContext ctx) {
        // 1. One query for all the leads
        List<Map<String, Object>> payload = new List<Map<String, Object>>();
        for (Lead l : [
            SELECT Id, FirstName, MobilePhone, Product_Category__c
            FROM Lead
            WHERE Id IN :leadIds
        ]) {
            payload.add(new Map<String, Object>{
                'leadId' => l.Id,
                'firstName' => l.FirstName,
                'phone' => l.MobilePhone,
                'category' => l.Product_Category__c
            });
        }

        // 2. One callout with the full list
        HttpRequest req = new HttpRequest();
        req.setEndpoint('callout:ImportaFacil_API/nurture/send');
        req.setMethod('POST');
        req.setHeader('Content-Type', 'application/json');
        req.setBody(JSON.serialize(payload));
        HttpResponse res = new Http().send(req);

        // 3. Fail loudly, so the error shows up in Apex Jobs
        if (res.getStatusCode() >= 300) {
            throw new NurtureException('Nurture call failed: ' + res.getStatusCode() + ' ' + res.getBody());
        }
    }
}