@IsTest
public with sharing class LeadScoringTest {
    @IsTest
    static void videoPointsByRange() {
        Assert.areEqual(40, LeadScoring.videoPoints(120));
        Assert.areEqual(25, LeadScoring.videoPoints(119));
        Assert.areEqual(25, LeadScoring.videoPoints(60));
        Assert.areEqual(10, LeadScoring.videoPoints(59));
        Assert.areEqual(10, LeadScoring.videoPoints(30));
        Assert.areEqual(0, LeadScoring.videoPoints(29));
    }

    @IsTest
    static void budgetPointsByRange() {
        Assert.areEqual(30, LeadScoring.budgetPoints(20000000));
        Assert.areEqual(20, LeadScoring.budgetPoints(19999999));
        Assert.areEqual(20, LeadScoring.budgetPoints(8000000));
        Assert.areEqual(10, LeadScoring.budgetPoints(7999999));
        Assert.areEqual(10, LeadScoring.budgetPoints(3000000));
        Assert.areEqual(0, LeadScoring.budgetPoints(2999999));
    }

    @IsTest
    static void experiencePointsByAnswer() {
        Assert.areEqual(30, LeadScoring.experiencePoints('1-2 times'));
        Assert.areEqual(20, LeadScoring.experiencePoints('Frequent'));
        Assert.areEqual(15, LeadScoring.experiencePoints('Never'));
        Assert.areEqual(0, LeadScoring.experiencePoints('OtherThing'));
        Assert.areEqual(0, LeadScoring.experiencePoints(null));
    }

    @IsTest
    static void scoresAna() {
        // 1. Prepare: a lead in memory
        Lead ana = new Lead(
            Video_Seconds__c = 150,
            Monthly_Budget__c = 9000000,
            Import_Experience__c = 'Never'
        );

        // 2. Run: the method we want to test
        Integer result = LeadScoring.score(ana);

        // 3. Check: 40 + 20 + 15
        Assert.areEqual(75, result);
    }

    @IsTest
    static void emptyLeadScoresZero() {
        Lead empty = new Lead();
        Integer result = LeadScoring.score(empty);
        Assert.areEqual(0, result);
    }
}