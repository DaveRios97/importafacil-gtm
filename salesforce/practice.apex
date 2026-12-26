List<Lead> leads = new List<Lead>{
    new Lead(LastName = 'Prueba Uno', Company = 'Test Shop'),
    new Lead(Company = 'Test Shop')
};

try {
    insert leads;
} catch (DmlException e) {
    System.debug('Failed: ' + e.getMessage());
}

Integer total = [SELECT COUNT() FROM Lead WHERE Company = 'Test Shop'];
System.debug('Total: ' + total);