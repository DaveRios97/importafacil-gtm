public with sharing class LeadScoring {

    public static final Integer MQL_THRESHOLD = 60;

    public static Integer videoPoints(Decimal seconds) {
        if (seconds >= 120) return 40;
        else if (seconds >= 60) return 25;
        else if (seconds >= 30) return 10;
        else return 0;        
    }

    public static Integer budgetPoints(Decimal budget){
        if (budget >= 20000000) return 30;
        else if (budget >= 8000000) return 20;
        else if (budget >= 3000000) return 10;
        else return 0;
    }

    public static Integer experiencePoints(String experience){
        switch on experience {
            when '1-2 times' { return 30; }
            when 'Frequent' { return 20; }
            when 'Never' { return 15; }
            when else { return 0; }
        }
    }

    public static Integer score (Lead l){
        Integer score = 0;
        score += videoPoints(l.Video_Seconds__c);
        score += budgetPoints(l.Monthly_Budget__c);
        score += experiencePoints(l.Import_Experience__c);
        return score;
    }
}