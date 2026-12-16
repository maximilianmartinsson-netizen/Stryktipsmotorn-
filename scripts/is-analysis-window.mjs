const parts = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Europe/Stockholm', weekday: 'short', hour: '2-digit', hour12: false
}).formatToParts(new Date());
const local = type => parts.find(part => part.type === type)?.value;
const ready = local('weekday') !== 'Sat' || ['13', '14'].includes(local('hour'));
console.log(`ready=${ready}`);

