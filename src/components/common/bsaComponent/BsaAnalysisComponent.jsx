import React, { Component } from "react";
import { Select, Input, Icon, Radio } from "antd";
const { Option } = Select;

const renderOptionMethod = tableOptions => {
  return tableOptions.map((item, index) => {
    return (
      <Option
        key={index}
        value={item.value || item.value === "" ? item.value : item}
      >
        {item.name ? item.name : item}
      </Option>
    );
  });
};

class SelectBsaComponent extends Component {
  render() {
    const { title, value, selectArr, element_name, otherSelectWidth } =
      this.props;
    return (
      <div className="detail-container">
        <div className="left-title">{title}</div>
        <div className="right-select">
          <Select
            onChange={value => this.props.elementChange(value, element_name)}
            value={value}
            dropdownMatchSelectWidth={!otherSelectWidth}
          >
            {renderOptionMethod(selectArr)}
          </Select>
        </div>
      </div>
    );
  }
}

class InputBsaComponent extends Component {
  render() {
    const { title, placeholder, value, element_name, type, disabled } =
      this.props;
    return (
      <div className="detail-container">
        <div className="left-title">{title}</div>
        <div className="right-select">
          <Input
            type={type == "number" ? "number" : "text"}
            onChange={e =>
              this.props.elementChange(
                type == "number" ? Number(e.target.value) : e.target.value,
                element_name
              )
            }
            disabled={disabled}
            placeholder={placeholder}
            value={value}
          />
        </div>
      </div>
    );
  }
}

class ButtonBsa extends Component {
  render() {
    const { in_operation } = this.props;
    return (
      <div className="bsa-button-container">
        {in_operation ? (
          <div className="bsa-form-content-button">
            <Icon type="loading" /> 运行中
          </div>
        ) : (
          <div
            className="bsa-form-content-button"
            onClick={this.props.submitClick}
          >
            运行
          </div>
        )}
      </div>
    );
  }
}

class BsaRadioComponent extends Component {
  render() {
    const { title, radioArr, value, element_name } = this.props;
    return (
      <div className="detail-container">
        <div className="left-title">{title}</div>
        <div className="right-select">
          <Radio.Group
            onChange={e => this.props.elementChange(e, element_name)}
            value={value}
          >
            {radioArr.map(item => {
              return (
                <Radio value={item.value} key={item.value}>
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

export { SelectBsaComponent, InputBsaComponent, ButtonBsa, BsaRadioComponent };
