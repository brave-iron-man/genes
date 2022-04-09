import React, { Component } from "react";

import {
  InputComponent,
  InputOtherComponent,
  SelectOtherComponent,
  ColpickComponent,
  SelectComponent,
  RadioComponent
} from "./FormComponent";

const fontSelectOptionsArr = ["sans", "serif", "mono"];

const maintitleFont = [
  { name: "Arial", value: "Arial" },
  { name: "Times New Roman", value: "Times New Roman" },
  { name: "Calibri", value: "Calibri" },
  { name: "verdana", value: "verdana" },
  { name: "宋体", value: "SimSun" },
  { name: "仿宋", value: "FangSong" },
  { name: "楷体", value: "KaiTi" },
  { name: "黑体", value: "SimHei" }
];

const fontsizeSelectOptionsArr = [
  "5",
  "6",
  "7",
  "8",
  "9",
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
    value: "5"
  },
  {
    name: "6",
    value: "6"
  },
  {
    name: "7",
    value: "7"
  },
  {
    name: "8",
    value: "8"
  },
  {
    name: "9",
    value: "9"
  },
  {
    name: "10",
    value: "10"
  },
  {
    name: "11",
    value: "11"
  },
  {
    name: "12",
    value: "12"
  },
  {
    name: "13",
    value: "13"
  },
  {
    name: "14",
    value: "14"
  },
  {
    name: "15",
    value: "15"
  },
  {
    name: "16",
    value: "16"
  },
  {
    name: "17",
    value: "17"
  },
  {
    name: "18",
    value: "18"
  },
  {
    name: "19",
    value: "19"
  },
  {
    name: "20",
    value: "20"
  }
];

class TitleModalComponent extends Component {
  render() {
    const {
      modalTitle,
      type,
      isRotate,
      isImage,
      isLegend_pos,
      legend_pos,
      isValue,
      inputValue,
      isSubtitle,
      subtitle,
      text_font,
      text_size,
      title_font,
      title_size,
      title
    } = this.props;
    return (
      <div className="modal-container modal-top-border">
        <div className="modal-title">{modalTitle}</div>
        <div className="adjustment-form-container">
          {isSubtitle
            ? null
            : type !== "tag" &&
              (isValue ? (
                <InputOtherComponent
                  labelName="标题"
                  placeholder="请输入图标的标题"
                  inputChartChange={this.props.inputChartChange}
                  value={inputValue}
                  title={title}
                />
              ) : (
                <InputComponent
                  labelName="标题"
                  placeholder="请输入图表的标题"
                  inputChartChange={this.props.inputChartChange}
                  title={title}
                />
              ))}
          {isSubtitle ? (
            <RadioComponent
              radioArr={[
                { value: true, name: "有" },
                { value: false, name: "无" }
              ]}
              value={subtitle}
              labelName="标题"
              radioChartChange={this.props.radioChartChange}
              tipContents={this.props.tipContents}
            />
          ) : null}
          {this.props.isAnalysisHeatmap ? null : (
            <SelectOtherComponent
              fontSelectOptionsArr={
                isImage ? fontSelectOptionsArr : maintitleFont
              }
              fontsizeSelectOptionsArr={
                isImage
                  ? imageFontsizeSelectOptionsArr
                  : fontsizeSelectOptionsArr
              }
              fontsizeValue={this.props.fontsizeValue}
              fontValue={this.props.fontValue}
              selecteOtherChange={this.props.selecteOtherChange}
              type={type}
              title_size={title_size}
              text_size={text_size}
              title_font={title_font}
              text_font={text_font}
            />
          )}
          {this.props.isAnalysisHeatmap ? null : (
            <ColpickComponent
              bg_color={this.props.bg_color}
              color_button={this.props.color_button}
            />
          )}

          {isRotate === true && (
            <SelectComponent
              labelName="旋转角度"
              selectOptionsArr={
                this.props.isOtherRotate
                  ? this.props.isOtherRotate
                  : ["0", "30", "45", "60", "90"]
              }
              value={this.props.rotateValue}
              selectChartChange={this.props.selectChartChange}
            />
          )}
          {isLegend_pos === true && (
            <RadioComponent
              radioArr={[
                { value: "top", name: "上" },
                { value: "bottom", name: "下" },
                { value: "left", name: "左" },
                { value: "right", name: "右" }
              ]}
              value={legend_pos}
              labelName="图注位置"
              radioChartChange={this.props.radioChartChange}
            />
          )}
        </div>
      </div>
    );
  }
}

export default TitleModalComponent;
