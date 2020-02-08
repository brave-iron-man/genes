import React, { useState, useCallback } from "react";
import { Modal, Input } from "antd";
const { TextArea } = Input;
const AddNotes = props => {
  const [textarea, setTextarea] = useState(props.textarea);
  const textareaChange = useCallback(
    e => {
      if (e.target.value.length <= 50) {
        setTextarea(e.target.value);
      }
    },
    [textarea]
  );
  return (
    <Modal
      title="添加备注"
      visible={props.visible}
      onOk={() => {
        if (!textarea.replace(/\s/g, "").length) return;
        props.hideModal({ textarea: textarea });
      }}
      onCancel={props.hideModal}
      okText="确认"
      cancelText="取消"
      maskClosable={false}
      centered={true}
      className="add-notes-modal"
    >
      <div style={{ position: "relative" }}>
        <TextArea onChange={textareaChange} value={textarea} />
        <div className="bottom">{textarea.length} / 50</div>
      </div>
    </Modal>
  );
};
export default AddNotes;
