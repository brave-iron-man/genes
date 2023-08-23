import React, { Component } from 'react';
import { Modal, Input, message } from 'antd';
import './../../style/editProjectName';
const InputComponent = (props) => {
  const {
    value,
    defaultValue,
    disabled,
    labelName,
    inputChange,
    onCompositionStart,
    onCompositionEnd,
  } = props;
  let inputValue = defaultValue ? { defaultValue } : { value };
  return (
    <div className="ep-name-style-input">
      <span className="epn-style-input-label">{labelName}</span>
      <Input
        className="epn-style-input-txt"
        disabled={disabled}
        onChange={inputChange}
        onCompositionStart={onCompositionStart}
        onCompositionEnd={onCompositionEnd}
        {...inputValue}
      />
    </div>
  );
};
export default class EditProjectName extends Component {
  lock = false;
  state = {
    name: '',
    tmpName: '',
  };

  inputChange = (value) => {
    if (value.length > 50) return;
    let states = this.state.tmpName ? { tmpName: value } : { name: value };
    this.setState(states);
  };

  // 中文输入开始
  compositionStart = () => {
    this.setState({
      tmpName: this.state.name,
    });
  };

  // 中文输入结束
  compositionEnd = (e) => {
    let value = e.target.value;
    let states =
      value.length > 50 ? { name: this.state.name } : { name: value };

    this.setState({
      ...states,
      tmpName: '',
    });
  };

  render() {
    const { name, tmpName } = this.state;
    const { value, callback, originDisabled } = this.props;
    return (
      <Modal
        visible={true}
        centered={true}
        title="项目名称修改"
        onCancel={() => callback('cancel', name)}
        onOk={() => {
          if (!name) {
            message.warning('请输入项目名称！');
            return;
          }
          callback('ok', name);
        }}
        className="edit-project-name-style"
      >
        <InputComponent
          value={value}
          labelName="原项目名称"
          disabled={originDisabled}
        />
        <InputComponent
          value={name}
          defaultValue={tmpName}
          labelName="新项目名称"
          onCompositionStart={this.compositionStart}
          onCompositionEnd={this.compositionEnd}
          inputChange={(e) => this.inputChange(e.target.value, 'name')}
        />
      </Modal>
    );
  }
}
