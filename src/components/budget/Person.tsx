interface PersonProps {
  name: string;
  studentId: string | number;
}

// 이름 옆에 학번을 흐리게 붙인다
const Person = ({ name, studentId }: PersonProps) => (
  <>
    {name} <span className="text-muted-foreground">{studentId}</span>
  </>
);

export default Person;
