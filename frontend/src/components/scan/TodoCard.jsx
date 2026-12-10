export default function TodoCard({ report }) {
  return (
    <div className="card todo-card">
      <span className="card__title">What to do now</span>
      {report.todo.map((text, i) => (
        <div key={text} className="todo-row">
          <span style={{ color: report.color }}>0{i + 1}</span>
          <span>{text}</span>
        </div>
      ))}
    </div>
  )
}
