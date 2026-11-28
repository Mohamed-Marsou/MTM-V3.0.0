/** Questions that open to their answers. The browser does the opening. */
export default function Questions({ items }: { items: { question: string; answer: string }[] }) {
  return (
    <div className="qs">
      {items.map((item, index) => (
        <details key={item.question} className="reveal" open={index === 0}>
          <summary>
            {item.question}
            <i aria-hidden="true">+</i>
          </summary>
          <p>{item.answer}</p>
        </details>
      ))}
    </div>
  );
}
