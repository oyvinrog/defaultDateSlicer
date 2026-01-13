/*
*  Power BI Visual CLI
*
*  Copyright (c) Microsoft Corporation
*  All rights reserved.
*  MIT License
*
*  Permission is hereby granted, free of charge, to any person obtaining a copy
*  of this software and associated documentation files (the ""Software""), to deal
*  in the Software without restriction, including without limitation the rights
*  to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
*  copies of the Software, and to permit persons to whom the Software is
*  furnished to do so, subject to the following conditions:
*
*  The above copyright notice and this permission notice shall be included in
*  all copies or substantial portions of the Software.
*
*  THE SOFTWARE IS PROVIDED *AS IS*, WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
*  IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
*  FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
*  AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
*  LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
*  OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
*  THE SOFTWARE.
*/
"use strict";

import powerbi from "powerbi-visuals-api";
import { FormattingSettingsService } from "powerbi-visuals-utils-formattingmodel";
import flatpickr from "flatpickr";
import { Instance as FlatpickrInstance } from "flatpickr/dist/types/instance";

import { DateSlicerSettingsModel } from "./dateSlicerSettings";
import { DateRangeFilter } from "./dateRangeFilter";
import { DatePresets } from "./datePresets";
import { DateRange } from "./visualInterfaces";

import VisualConstructorOptions = powerbi.extensibility.visual.VisualConstructorOptions;
import VisualUpdateOptions = powerbi.extensibility.visual.VisualUpdateOptions;
import IVisual = powerbi.extensibility.visual.IVisual;
import IVisualHost = powerbi.extensibility.visual.IVisualHost;
import DataViewCategoryColumn = powerbi.DataViewCategoryColumn;

import "./../style/visual.less";

export class Visual implements IVisual {
    private host: IVisualHost;
    private container: HTMLElement;
    private formattingSettingsService: FormattingSettingsService;
    private formattingSettings: DateSlicerSettingsModel;
    private dateRangeFilter: DateRangeFilter;

    private fromDateInput: HTMLInputElement;
    private toDateInput: HTMLInputElement;
    private fromDatePicker: FlatpickrInstance;
    private toDatePicker: FlatpickrInstance;

    private currentDateRange: DateRange;
    private dateColumn: DataViewCategoryColumn | null;
    private hasAppliedDefaults: boolean;

    constructor(options: VisualConstructorOptions) {
        console.log('Visual constructor', options);
        this.host = options.host;
        this.container = options.element;

        this.formattingSettingsService = new FormattingSettingsService();
        this.dateRangeFilter = new DateRangeFilter(this.host);

        this.currentDateRange = { fromDate: null, toDate: null };
        this.dateColumn = null;
        this.hasAppliedDefaults = false;

        this.initializeUI();
    }

    private initializeUI(): void {
        // Create main container
        const mainDiv = document.createElement('div');
        mainDiv.className = 'date-slicer-container';

        // Create date picker section
        const datePickerSection = document.createElement('div');
        datePickerSection.className = 'date-picker-section';

        // From date
        const fromDiv = document.createElement('div');
        fromDiv.className = 'date-input-group';
        const fromLabel = document.createElement('label');
        fromLabel.textContent = 'From:';
        this.fromDateInput = document.createElement('input');
        this.fromDateInput.type = 'text';
        this.fromDateInput.className = 'date-input';
        this.fromDateInput.placeholder = 'Select start date';
        fromDiv.appendChild(fromLabel);
        fromDiv.appendChild(this.fromDateInput);

        // To date
        const toDiv = document.createElement('div');
        toDiv.className = 'date-input-group';
        const toLabel = document.createElement('label');
        toLabel.textContent = 'To:';
        this.toDateInput = document.createElement('input');
        this.toDateInput.type = 'text';
        this.toDateInput.className = 'date-input';
        this.toDateInput.placeholder = 'Select end date';
        toDiv.appendChild(toLabel);
        toDiv.appendChild(this.toDateInput);

        datePickerSection.appendChild(fromDiv);
        datePickerSection.appendChild(toDiv);

        // Create preset buttons section
        const presetSection = document.createElement('div');
        presetSection.className = 'preset-buttons-section';

        const presets = DatePresets.getPresets();
        presets.forEach(preset => {
            const button = document.createElement('button');
            button.textContent = preset.label;
            button.className = 'preset-button';
            button.addEventListener('click', () => {
                const dateRange = preset.calculate();
                this.applyDateRange(dateRange);
            });
            presetSection.appendChild(button);
        });

        mainDiv.appendChild(datePickerSection);
        mainDiv.appendChild(presetSection);
        this.container.appendChild(mainDiv);

        // Initialize flatpickr instances
        this.initializeDatePickers();
    }

    private initializeDatePickers(): void {
        this.fromDatePicker = flatpickr(this.fromDateInput, {
            dateFormat: 'Y-m-d',
            onChange: (selectedDates) => {
                if (selectedDates.length > 0) {
                    this.currentDateRange.fromDate = selectedDates[0];
                    this.applyFilter();
                }
            }
        });

        this.toDatePicker = flatpickr(this.toDateInput, {
            dateFormat: 'Y-m-d',
            onChange: (selectedDates) => {
                if (selectedDates.length > 0) {
                    this.currentDateRange.toDate = selectedDates[0];
                    this.applyFilter();
                }
            }
        });
    }

    public update(options: VisualUpdateOptions): void {
        console.log('Visual update', options);

        // Update formatting settings
        if (options.dataViews && options.dataViews[0]) {
            this.formattingSettings = this.formattingSettingsService.populateFormattingSettingsModel(
                DateSlicerSettingsModel,
                options.dataViews[0]
            );

            // Extract date column
            if (options.dataViews[0].categorical &&
                options.dataViews[0].categorical.categories &&
                options.dataViews[0].categorical.categories.length > 0) {

                this.dateColumn = options.dataViews[0].categorical.categories[0];

                // Apply default dates if nothing is selected and we haven't applied defaults yet
                if (!this.hasAppliedDefaults &&
                    !this.currentDateRange.fromDate &&
                    !this.currentDateRange.toDate) {
                    this.applyDefaultDates();
                    this.hasAppliedDefaults = true;
                }
            }
        }
    }

    private applyDefaultDates(): void {
        console.log('Applying default dates');
        const lookbackDays = this.formattingSettings?.dateSettings?.defaultLookbackDays?.value || 30;
        const toDate = new Date();
        toDate.setHours(0, 0, 0, 0);
        const fromDate = new Date(toDate);
        fromDate.setDate(toDate.getDate() - lookbackDays);

        this.applyDateRange({ fromDate, toDate });
    }

    private applyDateRange(dateRange: DateRange): void {
        console.log('Applying date range', dateRange);
        this.currentDateRange = dateRange;

        // Update flatpickr displays
        if (dateRange.fromDate) {
            this.fromDatePicker.setDate(dateRange.fromDate, false);
        }
        if (dateRange.toDate) {
            this.toDatePicker.setDate(dateRange.toDate, false);
        }

        this.applyFilter();
    }

    private applyFilter(): void {
        console.log('Applying filter', this.currentDateRange);
        if (this.dateColumn) {
            this.dateRangeFilter.applyDateRangeFilter(
                this.currentDateRange.fromDate,
                this.currentDateRange.toDate,
                this.dateColumn
            );
        }
    }

    public getFormattingModel(): powerbi.visuals.FormattingModel {
        return this.formattingSettingsService.buildFormattingModel(this.formattingSettings);
    }

    public destroy(): void {
        // Cleanup flatpickr instances
        if (this.fromDatePicker) {
            this.fromDatePicker.destroy();
        }
        if (this.toDatePicker) {
            this.toDatePicker.destroy();
        }
    }
}
