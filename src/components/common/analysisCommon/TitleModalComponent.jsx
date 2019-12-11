import React, { Component } from "react";

import {
  InputComponent,
  SelectOtherComponent,
  ColpickComponent,
  SelectComponent
} from "./FormComponent";

const fontSelectOptionsArr = ["sans", "serif", "mono"];

const fontsizeSelectOptionsArr = ["10", "11", "12", "13", "14", "15", "16"];

class TitleModalComponent extends Component {
  render() {
    const { modalTitle, type, isRotate } = this.props;
    return (
      <div className="modal-container modal-top-border">
        <div className="modal-title">{modalTitle}</div>
        <div className="adjustment-form-container">
          {type !== "tag" && (
            <InputComponent
              labelName="标题"
              placeholder="请输入图表的标题"
              inputChartChange={this.props.inputChartChange}
            />
          )}

          <SelectOtherComponent
            fontSelectOptionsArr={fontSelectOptionsArr}
            fontsizeSelectOptionsArr={fontsizeSelectOptionsArr}
            fontsizeValue={this.props.fontsizeValue}
            fontValue={this.props.fontValue}
            selecteOtherChange={this.props.selecteOtherChange}
          />

          <ColpickComponent
            bg_color={this.props.bg_color}
            color_button={this.props.color_button}
          />

          {isRotate === true && (
            <SelectComponent
              labelName="旋转角度"
              selectOptionsArr={["0", "30", "45", "60", "90"]}
              value={this.props.rotateValue}
              selectChartChange={this.props.selectChartChange}
            />
          )}
        </div>
      </div>
    );
  }
}

export default TitleModalComponent;
