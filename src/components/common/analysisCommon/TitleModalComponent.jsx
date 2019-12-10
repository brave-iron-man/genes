import React, { Component } from "react";

import {
  InputComponent,
  SelectOtherComponent,
  ColpickComponent,
  SelectComponent
} from "./FormComponent";

class TitleModalComponent extends Component {
  render() {
    const { modalTitle, type, isRotate } = this.props;
    return (
      <div className="modal-container modal-top-border">
        <div className="modal-title">{modalTitle}</div>
        <div className="adjustment-form-container">
          {type !== "tag" && (
            <InputComponent labelName="标题" placeholder="请输入图表的标题" />
          )}

          <SelectOtherComponent
            fontSelectOptionsArr={[]}
            fontsizeSelectOptionsArr={[]}
            fontsizeValue={"12"}
            fontValue={"苹方"}
          />

          <ColpickComponent />

          {isRotate === true && (
            <SelectComponent
              labelName="旋转角度"
              selectOptionsArr={[]}
              value={"45"}
            />
          )}
        </div>
      </div>
    );
  }
}

export default TitleModalComponent;
