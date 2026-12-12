import { ActionButton } from "../registry/action-button";
import { Disclosure } from "../registry/disclosure";
import { SwitchField } from "../registry/switch-field";
import { PasswordField } from "../registry/password-field";
import { ChoiceGroup } from "../registry/choice-group";
import { CharacterField } from "../registry/character-field";
import { useState } from "react";
export function Demo({ id }: { id: string }) {
  const [pending, set] = useState(false);
  return (
    <div className="demo">
      {
        {
          "action-button": (
            <ActionButton
              pending={pending}
              onClick={() => {
                set(true);
                setTimeout(() => set(false), 1500);
              }}
            >
              {pending ? "Running preview" : "Run preview"}
            </ActionButton>
          ),
          disclosure: (
            <Disclosure label="What’s in the kit?">
              Ten skills, five roles, reference cards, project templates, and
              setup guides.
            </Disclosure>
          ),
          "switch-field": <SwitchField label="Weekly summary" />,
          "password-field": <PasswordField label="Sample password" />,
          "choice-group": (
            <ChoiceGroup
              name="density"
              label="Table density"
              options={["Compact", "Roomy"]}
            />
          ),
          "character-field": <CharacterField name="bio" label="Short bio" />,
        }[id]
      }
    </div>
  );
}
