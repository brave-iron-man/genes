import React from "react";
import { Select, Modal } from "antd";
import SortImageContainer from "./sort/SortImageContainer";
import arrayMove from "array-move";
import { history } from "../../../App";
import "../../../style/sourceMaterial";
const { Option } = Select;
const { confirm } = Modal;

class SourceMaterial extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      imageArr: [
        {
          url: "https://genescloud.cn/web/images/banner/mobile/1.png",
          id: "fdsgsdczxfsdgfsaf"
        },
        {
          url: "https://genescloud.cn/web/images/banner/mobile/2.png",
          id: "sdfasqweasdas"
        },
        {
          url: "https://genescloud.cn/web/images/banner/mobile/3.png",
          id: "adasdasdasdasdascx"
        }
      ]
    };
  }

  handleChange = () => {};

  onSortEnd = ({ oldIndex, newIndex }) => {
    const { imageArr } = this.state;
    this.setState({
      imageArr: arrayMove(imageArr, oldIndex, newIndex),
      index: arrayMove(imageArr, oldIndex, newIndex)
    });
  };

  addClick = () => {
    history.push({
      pathname: "/backend/source/editMaterial",
      state: {
        pageType: "add"
      }
    });
  };

  editClick = value => {
    history.push({
      pathname: "/backend/source/editMaterial",
      state: {
        pageType: "edit"
      }
    });
  };

  deleteClick = value => {
    confirm({
      title: "确定要删除图片吗?",
      content: "删除后将不可恢复，需要手动再次上传",
      okText: "确定",
      cancelText: "取消",
      okType: "danger",
      onOk() {
        console.log("OK");
      },
      onCancel() {
        console.log("Cancel");
      }
    });
  };

  render() {
    return (
      <div className="source-container">
        <div className="top-title">
          <span>素材中心</span>
          <span>/</span>
          <span className="third-span">上传图片</span>
        </div>
        <div className="border-container"></div>

        <div className="select-container">
          <div className="left-label">选择类别</div>
          <div className="select-element">
            <Select
              defaultValue="1"
              style={{ width: 240 }}
              onChange={this.handleChange}
            >
              <Option value="1">基因云小程序banner</Option>
            </Select>
          </div>
        </div>

        <div className="image-container">
          <div className="left-label">图片添加</div>
          <div className="image-element">
            <div className="left-image-container">
              <SortImageContainer
                arr={this.state.imageArr}
                axis="x"
                distance={10}
                onSortEnd={this.onSortEnd}
                editClick={this.editClick}
                deleteClick={this.deleteClick}
              />
            </div>
            <div className="add-image" onClick={this.addClick}>
              添加图片
            </div>
          </div>
        </div>

        <div className="button-container">
          <div className="button">确定</div>
        </div>
      </div>
    );
  }
}

export default SourceMaterial;
