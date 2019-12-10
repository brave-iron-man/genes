import React, { Component } from "react";
import { Select, Checkbox, Radio, Input } from "antd";
import { renderOptionMethod } from "../../../utils/tableMethods";

class SelectComponent extends Component {
  selectChange = value => {
    this.props.selectChange(value);
  };

  render() {
    const { selectOptionsArr, value, labelName } = this.props;

    return (
      <div className="form-details">
        <span className="form-label">{labelName}</span>
        <div className="form-element">
          <Select value={value} onChange={this.selectChange}>
            {renderOptionMethod(selectOptionsArr)}
          </Select>
        </div>
      </div>
    );
  }
}

class CheckboxComponent extends Component {
  onChange = value => {
    // this.props.selectChange(value);
  };

  render() {
    const { labelName, checkboxName } = this.props;

    return (
      <div className="form-details">
        <span className="form-label">{labelName}</span>
        <div className="form-element">
          <Checkbox onChange={this.onChange}>{checkboxName}</Checkbox>
        </div>
      </div>
    );
  }
}

class RadioComponent extends Component {
  onChange = () => {};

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

class InputComponent extends Component {
  onChange = () => {};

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
  selectChange = () => {};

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
            value={fontValue}
            onChange={this.selectChange}
            style={{ width: "140px" }}
          >
            {renderOptionMethod(fontSelectOptionsArr)}
          </Select>
          <Select
            value={fontsizeValue}
            onChange={this.selectChange}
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
    return (
      <div className="form-details">
        <span className="form-label">颜色</span>
        <div className="form-element">
          <div className="form-element-color-container">
            <div className="color-sample"></div>
            <div className="color-rgba">rgba(83,169,25,0.08)</div>
            <div className="color-button" id="color-button">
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
    const { value, selectOptionsArr, labelName } = this.props;
    return (
      <div className="element-detail">
        <span className="form-content-label">{labelName}</span>
        <Select value={value} onChange={this.selectChange}>
          {renderOptionMethod(selectOptionsArr)}
        </Select>
      </div>
    );
  }
}

export {
  SelectComponent,
  CheckboxComponent,
  RadioComponent,
  InputComponent,
  SelectOtherComponent,
  ColpickComponent,
  SelectAnalysisComponent
};
