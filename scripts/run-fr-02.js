// Keep the original command available for existing FR-02 reports and users.
process.argv.splice(2, 0, 'fr-02');
require('./run-feature');
