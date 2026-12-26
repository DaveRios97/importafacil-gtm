@IsTest
private class SendNurtureJobTest {

    @IsTest
    static void sendsOneJobFor200Leads() {
        // 1. Prepare: 200 leads with 75 points each
        Test.setMock(HttpCalloutMock.class, new NurtureMock());
        List<Lead> leads = new List<Lead>();
        for (Integer i = 0; i < 200; i++) {
            leads.add(new Lead(
                LastName = 'Retailer ' + i,
                Company = 'Shop ' + i,
                Status = 'New',
                Video_Seconds__c = 150,
                Monthly_Budget__c = 9000000,
                Import_Experience__c = 'Never'
            ));
        }

        // 2. Run: one insert for all of them
        Test.startTest();
        insert leads;
        Test.stopTest();    // the job runs here

        // 3. Check: 200 MQLs, but only one job
        Assert.areEqual(200, [SELECT COUNT() FROM Lead WHERE Status = 'MQL']);

        List<AsyncApexJob> jobs = [
            SELECT Status, NumberOfErrors
            FROM AsyncApexJob
            WHERE ApexClass.Name = 'SendNurtureJob'
        ];
        Assert.areEqual(1, jobs.size());
        Assert.areEqual('Completed', jobs[0].Status);
    }

    @IsTest
    static void editingAnMqlDoesNotSendAgain(){
        // 1. Prepare: a lead with 75 points
        Test.setMock(HttpCalloutMock.class, new NurtureMock());
        Lead ana = new Lead(
            LastName = 'Gómez',
            Company = 'Ana Shop',
            Status = 'New',
            Video_Seconds__c = 150,
            Monthly_Budget__c = 9000000,
            Import_Experience__c = 'Never'
        );

        // 2. Run: she becomes an MQL, then someone edits her company
        Test.startTest();
        insert ana;                    // new → MQL: one job
        ana.Company = 'Ana Store';
        update ana;                    // MQL → MQL: no job
        Test.stopTest();

        // 3. Check: still only one job
        List<AsyncApexJob> jobs = [
            SELECT Status
            FROM AsyncApexJob
            WHERE ApexClass.Name = 'SendNurtureJob'
        ];
        Assert.areEqual(1, jobs.size());
    }
}