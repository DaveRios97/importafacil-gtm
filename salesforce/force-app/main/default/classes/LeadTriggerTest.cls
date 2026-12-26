@IsTest
private class LeadTriggerTest {

    @IsTest
    static void newLeadBecomesMql() {
        Test.setMock(HttpCalloutMock.class, new NurtureMock());

        // 1. Prepare: 75 points
        Lead ana = new Lead(
            LastName = 'Gómez',
            Company = 'Ana Shop',
            Status = 'New',
            Video_Seconds__c = 150,
            Monthly_Budget__c = 9000000,
            Import_Experience__c = 'Never'
        );

        // 2. Run: saving fires the trigger
        insert ana;

        // 3. Check: read what was really saved
        Lead saved = [SELECT Score__c, Status FROM Lead WHERE Id = :ana.Id];
        Assert.areEqual(75, saved.Score__c);
        Assert.areEqual('MQL', saved.Status);
    }

    @IsTest
    static void nurturingLeadBecomesMql() {
        Test.setMock(HttpCalloutMock.class, new NurtureMock());

        // 1. Prepare: 75 points
        Lead ana = new Lead(
            LastName = 'Gómez',
            Company = 'Ana Shop',
            Status = 'Nurturing',
            Video_Seconds__c = 150,
            Monthly_Budget__c = 9000000,
            Import_Experience__c = 'Never'
        );

        // 2. Run: saving fires the trigger
        insert ana;

        // 3. Check: read what was really saved
        Lead saved = [SELECT Score__c, Status FROM Lead WHERE Id = :ana.Id];
        Assert.areEqual(75, saved.Score__c);
        Assert.areEqual('MQL', saved.Status);
    }

    @IsTest
    static void contactedLeadKeepsStatus() {
        // 1. Prepare: 75 points
        Lead ana = new Lead(
            LastName = 'Gómez',
            Company = 'Ana Shop',
            Status = 'Contacted',
            Video_Seconds__c = 150,
            Monthly_Budget__c = 9000000,
            Import_Experience__c = 'Never'
        );

        // 2. Run: saving fires the trigger
        insert ana;

        // 3. Check: read what was really saved
        Lead saved = [SELECT Score__c, Status FROM Lead WHERE Id = :ana.Id];
        Assert.areEqual(75, saved.Score__c);
        Assert.areEqual('Contacted', saved.Status);
    }

    @IsTest
    static void lowScoreStaysNew() {
        // 1. Prepare: 35 points
        Lead ana = new Lead(
            LastName = 'Gómez',
            Company = 'Ana Shop',
            Status = 'New',
            Video_Seconds__c = 20,
            Monthly_Budget__c = 9000000,
            Import_Experience__c = 'Never'
        );

        // 2. Run: saving fires the trigger
        insert ana;

        // 3. Check: read what was really saved
        Lead saved = [SELECT Score__c, Status FROM Lead WHERE Id = :ana.Id];
        Assert.areEqual(35, saved.Score__c);
        Assert.areEqual('New', saved.Status);
    }

    @IsTest
    static void videoSecondsNeverGoDown(){
        Test.setMock(HttpCalloutMock.class, new NurtureMock());
        
        // 1. Prepare: 75 points
        Lead ana = new Lead(
            LastName = 'Gómez',
            Company = 'Ana Shop',
            Status = 'New',
            Video_Seconds__c = 150,
            Monthly_Budget__c = 9000000,
            Import_Experience__c = 'Never'
        );

        // 2. Run: saving fires the trigger
        insert ana;

        // 3. Update: Udate with less seconds watched
        ana.Video_Seconds__c = 60;
        update ana;

        // 4. Check: read what was really saved
        Lead saved = [SELECT Video_Seconds__c, Score__c FROM Lead WHERE Id = :ana.Id];
        Assert.areEqual(150, saved.Video_Seconds__c);
        Assert.areEqual(75, saved.Score__c);
    }
}