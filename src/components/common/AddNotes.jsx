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
      visible={true}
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
        <TextArea
          onChange={textareaChange}
          value={textarea}
          style={{ background: "rgba(204, 204, 204, .5)" }}
        />
        <div className="bottom">{textarea ? textarea.length : 0} / 50</div>
      </div>
    </Modal>
  );
};
export default AddNotes;
