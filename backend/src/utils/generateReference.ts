export function generateBookingReference(): string {
  const year = new Date().getFullYear();
  const rand = Math.floor(10000 + Math.random() * 90000);
  return `RHB-${year}-${rand}`;
}

export function generateIssueReference(): string {
  const year = new Date().getFullYear();
  const rand = Math.floor(10000 + Math.random() * 90000);
  return `ISS-${year}-${rand}`;
}

export function generateReturnReference(): string {
  const year = new Date().getFullYear();
  const rand = Math.floor(10000 + Math.random() * 90000);
  return `RET-${year}-${rand}`;
}
