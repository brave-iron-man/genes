import React, { Component } from "react";
import { Modal, Input, message } from "antd";
import "./../../style/editProjectName";
const InputComponent = props => {
  const { value, disabled, labelName, inputChange } = props;
  return (
    <div className="ep-name-style-input">
      <span className="epn-style-input-label">{labelName}</span>
      <Input
        className="epn-style-input-txt"
        value={value}
        onChange={inputChange}
        disabled={disabled}
      />
    </div>
  );
};
export default class EditProjectName extends Component {
  state = {
    name: ""
  };

  inputChange = (value, type) => {
    if (value.length > 15) return;
    this.setState({
      name: value
    });
  };

  render() {
    const { name } = this.state;
    const { value, callback, originDisabled } = this.props;
    return (
      <Modal
        visible={true}
        centered={true}
        title="项目名称修改"
        onCancel={() => callback("cancel", name)}
        onOk={() => {
          if (!name) {
            message.warning("请输入项目名称！");
            return;
          }
          callback("ok", name);
        }}
        className="edit-project-name-style"
      >
        <InputComponent
          value={value}
          labelName="原项目名称"
          // inputChange={this.inputChange}
          disabled={originDisabled}
        />
        <InputComponent
          value={name}
          labelName="新项目名称"
          inputChange={e => this.inputChange(e.target.value, "name")}
        />
      </Modal>
    );
  }
}
