import React, { Component } from "react";

import {
  InputComponent,
  SelectOtherComponent,
  ColpickComponent,
  SelectComponent
} from "./FormComponent";

const fontSelectOptionsArr = ["sans", "serif", "mono"];

const maintitleFont = [
  { name: "Arial", value: "Arial" },
  { name: "Times New Roman", value: "Times New Roman" },
  { name: "Calibri", value: "Calibri" },
  { name: "verdana", value: "verdana" },
  { name: "微软雅黑", value: "Microsoft Yahei" },
  { name: "宋体", value: "SimSun" },
  { name: "仿宋", value: "FangSong" },
  { name: "楷体", value: "KaiTi" },
  { name: "黑体", value: "SimHei" }
];

const fontsizeSelectOptionsArr = [
  "10",
  "11",
  "12",
  "13",
  "14",
  "15",
  "16",
  "17",
  "18",
  "19",
  "20"
];

const imageFontsizeSelectOptionsArr = [
  {
    name: "5",
    value: "0.5"
  },
  {
    name: "6",
    value: "0.6"
  },
  {
    name: "7",
    value: "0.7"
  },
  {
    name: "8",
    value: "0.8"
  },
  {
    name: "9",
    value: "0.9"
  },
  {
    name: "10",
    value: "1"
  },
  {
    name: "11",
    value: "1.1"
  },
  {
    name: "12",
    value: "1.2"
  },
  {
    name: "13",
    value: "1.3"
  },
  {
    name: "14",
    value: "1.4"
  },
  {
    name: "15",
    value: "1.5"
  }
];

class TitleModalComponent extends Component {
  render() {
    const { modalTitle, type, isRotate, isImage } = this.props;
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
            fontSelectOptionsArr={
              isImage ? fontSelectOptionsArr : maintitleFont
            }
            fontsizeSelectOptionsArr={
              isImage ? imageFontsizeSelectOptionsArr : fontsizeSelectOptionsArr
            }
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
