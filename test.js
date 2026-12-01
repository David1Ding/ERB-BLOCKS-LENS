const assert = require('node:assert/strict');
const {parse} = require('./parser');
const {groups,at} = parse(['% if cond','    % items.each do |item|','      % next unless item.enabled?','      measure("<%= item.name %>");','    % end','% else','    measure("default");','% end','','<% if cond -%>','  measure("enabled");','<% end -%>']);
assert.deepEqual(groups.map(g=>[g.depth,g.parts.map(p=>p.line)]), [[1,[1,4]],[0,[0,5,7]],[0,[9,11]]]);
assert(!at.has(2));
assert(!at.has(3));
assert.equal(groups[2].parts[0].start,3);
assert.equal(parse(['<%# if x %>','<%= if x %>','%% if x','% end']).groups.length,0);
assert.deepEqual(parse(['<%- if x -%>','<% end %>']).groups[0].parts.map(p=>p.start),[4,3]);
console.log('ERB parser tests passed.');

const fs = require('node:fs');
const fixture = fs.readFileSync(__dirname+'/demo.java.erb','utf8').split(/\r?\n/);
const mixed = parse(fixture);
assert.deepEqual(mixed.groups.map(g=>g.parts.map(p=>p.line)), [[5,12],[4,13,15],[18,20]]);
assert(!mixed.at.has(9)); // Java if
assert(!mixed.at.has(11)); // Java closing brace
assert(!mixed.at.has(17)); // ERB comment
console.log('Mixed Java / ERB parser tests passed.');

const {regions} = require('./regions');
const segments = (lines) => Object.fromEntries(Object.entries(regions(lines)).map(([k,rs])=>[k,rs.map(r=>lines[r.line].slice(r.start,r.end))]));
assert.deepEqual(segments(['  % if x', 'String value = "<%= foo %>";', '  % end']), {java:['String value = "','";'], ruby:['  % if x','<%= foo %>','  % end']});
assert.deepEqual(segments(['int rem = n % 2;','  %% escaped','<%% literal %> <%= a %> + <%= b %>']), {java:['int rem = n % 2;','  %% escaped','<%% literal %> ',' + '],ruby:['<%= a %>','<%= b %>']});
assert.deepEqual(segments(['<%# comment', '', ' ends %> int a;', '<% incomplete', 'foo']), {java:[' int a;'],ruby:['<%# comment',' ends %>','<% incomplete','foo']});
console.log('Region tint boundary tests passed.');
