import React, { Component } from "react";
import { Select, Checkbox, Radio, Input } from "antd";
import { renderOptionMethod, colorRgb } from "../../../utils/tableMethods";
import { IconFontSymbol } from "../IconFontComponent";

const fontSize = { fontSize: "45px" };
const { Option } = Select;

class SelectComponent extends Component {
  selectChange = value => {
    this.props.selectChartChange(value);
  };

  render() {
    const { selectOptionsArr, value, labelName } = this.props;

    return (
      <div className="form-details">
        <span className="form-label">{labelName}</span>
        <div className="form-element">
          <Select defaultValue={value} onChange={this.selectChange}>
            {renderOptionMethod(selectOptionsArr)}
          </Select>
        </div>
      </div>
    );
  }
}

class SelectIconComponent extends Component {
  selectChange = value => {
    this.props.selectChartChange(value);
  };

  render() {
    const { selectOptionsArr, value, labelName } = this.props;
    return (
      <div className="form-details">
        <span className="form-label">{labelName}</span>
        <div className="form-element">
          <Select defaultValue={value} onChange={this.selectChange}>
            {selectOptionsArr.map((item, index) => {
              return (
                <Option key={index} value={item.value}>
                  <span style={{ position: "absolute", top: "-7px" }}>
                    <IconFontSymbol icon={item.icon} style={fontSize} />
                  </span>
                  <span style={{ marginRight: "55px" }}></span>
                  {item.name}
                </Option>
              );
            })}
          </Select>
        </div>
      </div>
    );
  }
}

class CheckboxComponent extends Component {
  onChange = e => {
    this.props.checkboxChartChange(e.target.checked);
  };

  render() {
    const { labelName, checkboxName, checked } = this.props;

    return (
      <div className="form-details">
        <span className="form-label">{labelName}</span>
        <div className="form-element">
          <Checkbox onChange={this.onChange} checked={checked}>
            {checkboxName}
          </Checkbox>
        </div>
      </div>
    );
  }
}

class RadioComponent extends Component {
  onChange = e => {
    this.props.radioChartChange(e.target.value);
  };

  render() {
    const { labelName, radioArr, value } = this.props;
    return (
      <div className="form-details">
        <span className="form-label">{labelName}</span>
        <div className="form-element">
          <Radio.Group onChange={this.onChange} value={value}>
            {radioArr.map((item, index) => {
              return (
                <Radio value={item.value} key={index}>
                  {item.name}
                </Radio>
              );
            })}
          </Radio.Group>
        </div>
      </div>
    );
  }
}

class RadioWordwrap extends Component {
  onChange = e => {
    this.props.radioChange(
      this.props.type
        ? {
            type: this.props.type,
            value: e.target.value
          }
        : e.target.value
    );
  };
  render() {
    const {
      labelName,
      radioArr,
      defaultStatus,
      value,
      radioStyle,
      labelNameStyle,
      radioGroupStyle,
      radioGroupSubStyle,
      radioGroupSubArrStyle,
      radioGroupSubSpanStyle,
      radioGroupSubSpanArrStyle
    } = this.props;
    let defaultObj = defaultStatus ? { defaultValue: value } : { value: value };
    return (
      <div style={{ display: "flex", ...radioStyle }}>
        <span style={{ whiteSpace: "nowrap", ...labelNameStyle }}>
          {labelName}
        </span>
        <div style={{ display: "flex", flexWrap: "wrap", ...radioGroupStyle }}>
          {
            <Radio.Group onChange={this.onChange} {...defaultObj}>
              {radioArr.map((item, index) => (
                <Radio
                  value={item.value}
                  style={{ ...radioGroupSubStyle }}
                  style={
                    radioGroupSubArrStyle && radioGroupSubArrStyle.length
                      ? {
                          ...radioGroupSubArrStyle[index],
                          ...radioGroupSubStyle
                        }
                      : { ...radioGroupSubStyle }
                  }
                  key={item.value}
                >
                  <span
                    style={
                      radioGroupSubSpanArrStyle &&
                      radioGroupSubSpanArrStyle.length
                        ? {
                            ...radioGroupSubSpanArrStyle[index],
                            ...radioGroupSubSpanStyle
                          }
                        : { ...radioGroupSubSpanStyle }
                    }
                  >
                    {item.name}
                  </span>
                </Radio>
              ))}
            </Radio.Group>
          }
        </div>
      </div>
    );
  }
}

class InputComponent extends Component {
  onChange = e => {
    this.props.inputChartChange(e.target.value);
  };

  render() {
    const { labelName, placeholder } = this.props;
    return (
      <div className="form-details">
        <span className="form-label">{labelName}</span>
        <div className="form-element">
          <Input onChange={this.onChange} placeholder={placeholder} />
        </div>
      </div>
    );
  }
}

class SelectOtherComponent extends Component {
  selectChange = (value, type) => {
    this.props.selecteOtherChange(value, type);
  };

  render() {
    const {
      fontsizeSelectOptionsArr,
      fontSelectOptionsArr,
      fontValue,
      fontsizeValue
    } = this.props;
    return (
      <div className="form-details">
        <span className="form-label">字体</span>
        <div className="form-element">
          <Select
            defaultValue={fontValue}
            onChange={value => this.selectChange(value, "font")}
            style={{ width: "140px" }}
          >
            {renderOptionMethod(fontSelectOptionsArr)}
          </Select>
          <Select
            defaultValue={fontsizeValue}
            onChange={value => this.selectChange(value, "fontSize")}
            style={{ width: "60px", marginLeft: "20px" }}
          >
            {renderOptionMethod(fontsizeSelectOptionsArr)}
          </Select>
        </div>
      </div>
    );
  }
}

class ColpickComponent extends Component {
  render() {
    const { bg_color, color_button, label_name } = this.props;
    return (
      <div className="form-details">
        <span
          className="form-label"
          style={{ position: "relative", top: "-11px" }}
        >
          {label_name ? label_name : "颜色"}
        </span>
        <div className="form-element">
          <div className="form-element-color-container">
            <div
              className="color-sample"
              style={{ background: bg_color }}
            ></div>
            <div className="color-rgba">{colorRgb(bg_color)}</div>
            <div className="color-button" id={color_button}>
              <img src={require("../../../image/color_template.png")} alt="" />
            </div>
          </div>
        </div>
      </div>
    );
  }
}

class SelectAnalysisComponent extends Component {
  selectChange = value => {
    this.props.selectChange(value);
  };
  render() {
    const { value, selectOptionsArr, labelName, isValue } = this.props;
    return (
      <div className="element-detail">
        <span className="form-content-label">{labelName}</span>
        {isValue ? (
          <Select value={value} onChange={this.selectChange}>
            {renderOptionMethod(selectOptionsArr)}
          </Select>
        ) : (
          <Select defaultValue={value} onChange={this.selectChange}>
            {renderOptionMethod(selectOptionsArr)}
          </Select>
        )}
      </div>
    );
  }
}

class RadioAnalysisComponent extends Component {
  radioChange = e => {
    this.props.radioChange(e.target.value);
  };

  render() {
    const { radioList, radioValue, labelName, isValue } = this.props;
    return (
      <div className="element-detail">
        <span className="form-content-label">{labelName}</span>
        {isValue ? (
          <Radio.Group value={radioValue} onChange={this.radioChange}>
            {radioList.map((item, index) => {
              return (
                <Radio value={item.value} key={index}>
                  {item.name}
                </Radio>
              );
            })}
          </Radio.Group>
        ) : (
          <Radio.Group defaultValue={radioValue} onChange={this.radioChange}>
            {radioList.map((item, index) => {
              return (
                <Radio value={item.value} key={index}>
                  {item.name}
                </Radio>
              );
            })}
          </Radio.Group>
        )}
      </div>
    );
  }
}

const tipsElement = <span>Top</span>;

class InputAddonAnalysisComponent extends Component {
  onChange = e => {
    this.props.inputAnalysisChange(e.target.value);
  };

  render() {
    const { inputValue, labelName } = this.props;

    return (
      <div className="element-detail">
        <span className="form-content-label input-label">{labelName}</span>
        <Input
          type="text"
          addonBefore={tipsElement}
          onChange={this.onChange}
          value={inputValue}
        />
      </div>
    );
  }
}

export {
  SelectIconComponent,
  SelectComponent,
  CheckboxComponent,
  RadioComponent,
  RadioWordwrap,
  InputComponent,
  SelectOtherComponent,
  ColpickComponent,
  SelectAnalysisComponent,
  RadioAnalysisComponent,
  InputAddonAnalysisComponent
};
