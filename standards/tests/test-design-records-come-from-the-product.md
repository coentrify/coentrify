# Test Design: Records Come From The Product

How a test gets the records it works on: the product makes each one, and the test sets only what its case is about. The rest of test design is in [Test Design](test-design.md).

## Why

A record typed by hand holds the fields it had that day. A field added later breaks the test while the product is right, and the red test holds up every landing after it.

## How To Apply

- A test makes a record of the product through the product's own constructor or factory, then sets the fields its case is about.
- Where the product has neither, the tests of that record share one factory.
- A field added to the record later then reaches every test by itself.
- The import ties the test to the record, so a change to the record picks the test ([Test Design: Run What A Change Reaches](test-design-run-what-a-change-reaches.md#the-pick)).
- A record from outside the product, such as an old save or an API's answer, stays a sample of the real thing, and no constructor makes it ([Test The System Behind A Mock](test-the-system-behind-a-mock.md#sample-output)).
- A project's lint can refuse a literal in a test that holds several fields of a known record, naming the record's constructor. The project lists the records that count.

## The Id

- A case reads the id the product gave a record, off what made it or off the store, and never writes down the one it expects. A plain `1` looks like any other number, and every case that holds it fails the day ids are given another way.
- One helper beside the test setup gives that id, such as "the record this case made".
- A case about the id itself, such as its length or that two differ, is the only one that names its shape.
- A cheap trial: the function that gives the ids gives others in a scratch copy, and only the cases about the id fail.

## Saving

- A test of saving gathers the state from the product itself, so a new part is in it on the day it is added. A refused part is named.
- Every source that gives the saved state a part picks that test, read from the code and held by a case.
- Two faults prove the test: a real part taken off the list, and a made-up part the list never heard of.

## Example

A test of an overdue invoice makes the invoice the way the shop does, then sets its due date. The test never types the whole invoice.

## Related

- [Test Design](test-design.md)
- [Test Design: A Test Holds A System](test-design-a-test-holds-a-system.md)
- [Realistic Test Data Variance](realistic-test-data-variance.md)
- [Test The System Behind A Mock](test-the-system-behind-a-mock.md)
