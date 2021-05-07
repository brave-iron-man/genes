import React from "react";
import { Select, Modal } from "antd";
import SortImageContainer from "./sort/SortImageContainer";
import arrayMove from "array-move";
import { history } from "../../../App";
import { handleFetchGet } from "../../../request/request";
import "../../../style/sourceMaterial";
const { Option } = Select;
const { confirm } = Modal;

class SourceMaterial extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      type: "mobile",
      imageArr: []
    };
  }

  componentDidMount() {
    this.getImageList(this.state.type);
  }

  getImageList = type => {
    handleFetchGet(`banner/banners/?type=${type}`).then(res => {
      if (res.data.code === 2000) {
        this.setState({
          imageArr: res.data.banner_list
        });
      }
    });
  };

  handleChange = value => {
    this.state.type = value;
    this.getImageList(value);
  };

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
              defaultValue={this.state.type}
              style={{ width: 240 }}
              onChange={this.handleChange}
            >
              <Option value="index">PC首页单图</Option>
              <Option value="mobile">小程序首页轮播</Option>
              <Option value="plot">云图汇轮播</Option>
              <Option value="college">云学院轮播</Option>
              <Option value="analysis">云分析轮播</Option>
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
