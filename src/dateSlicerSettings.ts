import { formattingSettings } from "powerbi-visuals-utils-formattingmodel";
import FormattingSettingsCard = formattingSettings.SimpleCard;
import FormattingSettingsModel = formattingSettings.Model;

class DateSettingsCard extends FormattingSettingsCard {
    public defaultLookbackDays = new formattingSettings.NumUpDown({
        name: "defaultLookbackDays",
        displayName: "Default Lookback Days",
        value: 30
    });

    public name: string = "dateSettings";
    public displayName: string = "Date Settings";
    public slices = [this.defaultLookbackDays];
}

export class DateSlicerSettingsModel extends FormattingSettingsModel {
    public dateSettings: DateSettingsCard = new DateSettingsCard();
    public cards = [this.dateSettings];
}
