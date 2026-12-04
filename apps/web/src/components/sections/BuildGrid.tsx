import Icon from "@/components/ui/Icon";
import { projectTypes } from "@/content/build";

export default function BuildGrid() {
  return (
    <ul className="inc">
      {projectTypes.map((item) => (
        <li key={item.name} className={`panel reveal ${item.tone}`}>
          <span className="capIcon">
            <Icon name={item.icon} size={22} strokeWidth={1.7} />
          </span>
          <h3 className="disp">{item.name}</h3>
          <p>{item.text}</p>
        </li>
      ))}
    </ul>
  );
}
