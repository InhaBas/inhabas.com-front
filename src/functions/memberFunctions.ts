// 교수처럼 학년이 없는 사람은 학년이 0으로 온다
export const formatMajorGrade = ({ major, grade }: { major: string; grade: number }) =>
  grade > 0 ? `${major} ${grade}학년` : major;

export const joinNames = (members: { name: string }[]) =>
  members.map(({ name }) => name).join(', ');
